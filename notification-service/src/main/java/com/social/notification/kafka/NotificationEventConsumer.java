package com.social.notification.kafka;

import com.social.notification.dto.NotificationCreateRequest;
import com.social.notification.dto.NotificationEventDto;
import com.social.notification.service.NotificationService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;

@Component
public class NotificationEventConsumer {

    private static final Logger log = LoggerFactory.getLogger(NotificationEventConsumer.class);

    private final NotificationService notificationService;

    @Autowired
    public NotificationEventConsumer(NotificationService notificationService) {
        this.notificationService = notificationService;
    }

    @KafkaListener(topics = "${app.kafka.topics.notification:notification-events}", groupId = "${spring.kafka.consumer.group-id:notification-consumer-group}")
    public void consumeNotificationEvent(NotificationEventDto event) {
        try {
            log.info("Received Kafka Notification Event for user {}: {} - {}",
                    event.getRecipientUserId(), event.getType(), event.getMessage());

            NotificationCreateRequest request = new NotificationCreateRequest();
            request.setRecipientUserId(event.getRecipientUserId());
            request.setActorUserId(event.getActorUserId());
            request.setActorUsername(event.getActorUsername());
            request.setActorAvatar(event.getActorAvatar());
            request.setPostId(event.getPostId());
            request.setType(event.getType());
            request.setMessage(event.getMessage());

            notificationService.createNotification(request);
        } catch (Exception e) {
            log.error("Error processing Kafka notification event: {}", e.getMessage(), e);
        }
    }
}
