package com.social.like.kafka;

import com.social.like.dto.NotificationEventDto;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Component;

@Component
public class LikeEventProducer {

    private static final Logger log = LoggerFactory.getLogger(LikeEventProducer.class);

    private final KafkaTemplate<String, Object> kafkaTemplate;

    @Value("${app.kafka.topics.notification:notification-events}")
    private String notificationTopic;

    @Autowired(required = false)
    public LikeEventProducer(KafkaTemplate<String, Object> kafkaTemplate) {
        this.kafkaTemplate = kafkaTemplate;
    }

    public void sendLikeNotification(NotificationEventDto event) {
        if (kafkaTemplate != null) {
            try {
                log.info("Publishing Like Notification Event to Kafka topic '{}': {}", notificationTopic, event);
                kafkaTemplate.send(notificationTopic, String.valueOf(event.getRecipientUserId()), event);
            } catch (Exception e) {
                log.warn("Failed to publish like event to Kafka (Kafka might be offline): {}", e.getMessage());
            }
        } else {
            log.info("KafkaTemplate is not configured; skipping Kafka event publication.");
        }
    }
}
