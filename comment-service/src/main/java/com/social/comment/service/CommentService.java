package com.social.comment.service;

import com.social.comment.client.PostClient;
import com.social.comment.dto.CommentCreateRequest;
import com.social.comment.dto.CommentResponse;
import com.social.comment.dto.NotificationEventDto;
import com.social.comment.entity.Comment;
import com.social.comment.kafka.CommentEventProducer;
import com.social.comment.repository.CommentRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class CommentService {

    private static final Logger log = LoggerFactory.getLogger(CommentService.class);

    private final CommentRepository commentRepository;
    private final CommentEventProducer eventProducer;
    private final PostClient postClient;

    @Autowired
    public CommentService(CommentRepository commentRepository,
                          CommentEventProducer eventProducer,
                          @Autowired(required = false) PostClient postClient) {
        this.commentRepository = commentRepository;
        this.eventProducer = eventProducer;
        this.postClient = postClient;
    }

    @Transactional
    public CommentResponse createComment(CommentCreateRequest request) {
        Long postAuthorId = request.getPostAuthorId();

        // Use OpenFeign PostClient to dynamically retrieve authorId if not provided
        if (postAuthorId == null && postClient != null) {
            try {
                Map<String, Object> postData = postClient.getPostById(request.getPostId());
                if (postData != null && postData.get("userId") != null) {
                    postAuthorId = Long.valueOf(postData.get("userId").toString());
                }
            } catch (Exception e) {
                log.warn("Could not fetch post author via OpenFeign postClient: {}", e.getMessage());
            }
        }

        if (postAuthorId == null) {
            postAuthorId = 0L; // Fallback
        }

        Comment comment = new Comment(
                request.getPostId(),
                postAuthorId,
                request.getUserId(),
                request.getUsername(),
                request.getUserAvatar(),
                request.getContent()
        );

        Comment saved = commentRepository.save(comment);

        // Publish event to Kafka if commenter is not the post author
        if (postAuthorId > 0 && !postAuthorId.equals(request.getUserId())) {
            NotificationEventDto event = new NotificationEventDto(
                    postAuthorId,
                    request.getUserId(),
                    request.getUsername(),
                    request.getUserAvatar(),
                    request.getPostId(),
                    "COMMENT",
                    request.getUsername() + " commented on your post: \"" + truncate(request.getContent(), 40) + "\""
            );
            eventProducer.sendCommentNotification(event);
        }

        return mapToResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<CommentResponse> getCommentsByPostId(Long postId) {
        return commentRepository.findByPostIdOrderByCreatedAtAsc(postId).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public long getCommentCount(Long postId) {
        return commentRepository.countByPostId(postId);
    }

    @Transactional
    public void deleteComment(Long id) {
        if (!commentRepository.existsById(id)) {
            throw new RuntimeException("Comment not found with id: " + id);
        }
        commentRepository.deleteById(id);
    }

    private CommentResponse mapToResponse(Comment comment) {
        return new CommentResponse(
                comment.getId(),
                comment.getPostId(),
                comment.getPostAuthorId(),
                comment.getUserId(),
                comment.getUsername(),
                comment.getUserAvatar(),
                comment.getContent(),
                comment.getCreatedAt()
        );
    }

    private String truncate(String text, int maxLength) {
        if (text == null) return "";
        return text.length() <= maxLength ? text : text.substring(0, maxLength) + "...";
    }
}
