package com.social.like.service;

import com.social.like.client.PostClient;
import com.social.like.dto.LikeStatusResponse;
import com.social.like.dto.LikeToggleRequest;
import com.social.like.dto.NotificationEventDto;
import com.social.like.entity.PostLike;
import com.social.like.kafka.LikeEventProducer;
import com.social.like.repository.LikeRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Map;
import java.util.Optional;

@Service
public class LikeService {

    private static final Logger log = LoggerFactory.getLogger(LikeService.class);

    private final LikeRepository likeRepository;
    private final LikeEventProducer eventProducer;
    private final PostClient postClient;

    @Autowired
    public LikeService(LikeRepository likeRepository,
                       LikeEventProducer eventProducer,
                       @Autowired(required = false) PostClient postClient) {
        this.likeRepository = likeRepository;
        this.eventProducer = eventProducer;
        this.postClient = postClient;
    }

    @Transactional
    public LikeStatusResponse toggleLike(LikeToggleRequest request) {
        Long postId = request.getPostId();
        Long userId = request.getUserId();
        Long postAuthorId = request.getPostAuthorId();

        // Use OpenFeign PostClient to retrieve authorId if not supplied
        if (postAuthorId == null && postClient != null) {
            try {
                Map<String, Object> postData = postClient.getPostById(postId);
                if (postData != null && postData.get("userId") != null) {
                    postAuthorId = Long.valueOf(postData.get("userId").toString());
                }
            } catch (Exception e) {
                log.warn("Could not fetch post author via OpenFeign postClient: {}", e.getMessage());
            }
        }

        if (postAuthorId == null) {
            postAuthorId = 0L;
        }

        Optional<PostLike> existingLike = likeRepository.findByPostIdAndUserId(postId, userId);

        boolean isLiked;
        String message;

        if (existingLike.isPresent()) {
            likeRepository.deleteByPostIdAndUserId(postId, userId);
            isLiked = false;
            message = "Post unliked";
        } else {
            PostLike newLike = new PostLike(
                    postId,
                    postAuthorId,
                    userId,
                    request.getUsername(),
                    request.getUserAvatar()
            );
            likeRepository.save(newLike);
            isLiked = true;
            message = "Post liked";

            // Dispatch Kafka notification event if user is not the post author
            if (postAuthorId > 0 && !postAuthorId.equals(userId)) {
                NotificationEventDto event = new NotificationEventDto(
                        postAuthorId,
                        userId,
                        request.getUsername(),
                        request.getUserAvatar(),
                        postId,
                        "LIKE",
                        request.getUsername() + " liked your post"
                );
                eventProducer.sendLikeNotification(event);
            }
        }

        long count = likeRepository.countByPostId(postId);
        return new LikeStatusResponse(postId, count, isLiked, message);
    }

    @Transactional(readOnly = true)
    public LikeStatusResponse getLikeStatus(Long postId, Long userId) {
        long count = likeRepository.countByPostId(postId);
        boolean isLiked = userId != null && likeRepository.existsByPostIdAndUserId(postId, userId);
        return new LikeStatusResponse(postId, count, isLiked, isLiked ? "Liked" : "Not liked");
    }

    @Transactional(readOnly = true)
    public long getLikeCount(Long postId) {
        return likeRepository.countByPostId(postId);
    }
}
