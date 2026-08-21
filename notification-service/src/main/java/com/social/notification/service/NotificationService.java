package com.social.notification.service;

import com.social.notification.dto.NotificationCreateRequest;
import com.social.notification.dto.NotificationResponse;
import com.social.notification.entity.Notification;
import com.social.notification.repository.NotificationRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class NotificationService {

    private final NotificationRepository notificationRepository;

    @Autowired
    public NotificationService(NotificationRepository notificationRepository) {
        this.notificationRepository = notificationRepository;
    }

    @Transactional
    public NotificationResponse createNotification(NotificationCreateRequest request) {
        String avatar = request.getActorAvatar();
        if (avatar == null || avatar.trim().isEmpty()) {
            avatar = "https://api.dicebear.com/7.x/avataaars/svg?seed=" + request.getActorUsername();
        }

        Notification notification = new Notification(
                request.getRecipientUserId(),
                request.getActorUserId(),
                request.getActorUsername(),
                avatar,
                request.getPostId(),
                request.getType(),
                request.getMessage()
        );

        Notification saved = notificationRepository.save(notification);
        return mapToResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<NotificationResponse> getNotificationsForUser(Long userId) {
        return notificationRepository.findByRecipientUserIdOrderByCreatedAtDesc(userId).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public long getUnreadCount(Long userId) {
        return notificationRepository.countByRecipientUserIdAndIsReadFalse(userId);
    }

    @Transactional
    public NotificationResponse markAsRead(Long id) {
        Notification notification = notificationRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Notification not found with id: " + id));
        notification.setRead(true);
        Notification updated = notificationRepository.save(notification);
        return mapToResponse(updated);
    }

    @Transactional
    public void markAllAsRead(Long userId) {
        List<Notification> unreadList = notificationRepository.findByRecipientUserIdAndIsReadFalse(userId);
        for (Notification n : unreadList) {
            n.setRead(true);
        }
        notificationRepository.saveAll(unreadList);
    }

    private NotificationResponse mapToResponse(Notification n) {
        return new NotificationResponse(
                n.getId(),
                n.getRecipientUserId(),
                n.getActorUserId(),
                n.getActorUsername(),
                n.getActorAvatar(),
                n.getPostId(),
                n.getType(),
                n.getMessage(),
                n.isRead(),
                n.getCreatedAt()
        );
    }
}
