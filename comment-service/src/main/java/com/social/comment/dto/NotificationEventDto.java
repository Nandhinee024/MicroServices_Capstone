package com.social.comment.dto;

import java.io.Serializable;

public class NotificationEventDto implements Serializable {

    private Long recipientUserId;
    private Long actorUserId;
    private String actorUsername;
    private String actorAvatar;
    private Long postId;
    private String type; // LIKE or COMMENT
    private String message;

    public NotificationEventDto() {
    }

    public NotificationEventDto(Long recipientUserId, Long actorUserId, String actorUsername, String actorAvatar, Long postId, String type, String message) {
        this.recipientUserId = recipientUserId;
        this.actorUserId = actorUserId;
        this.actorUsername = actorUsername;
        this.actorAvatar = actorAvatar;
        this.postId = postId;
        this.type = type;
        this.message = message;
    }

    public Long getRecipientUserId() {
        return recipientUserId;
    }

    public void setRecipientUserId(Long recipientUserId) {
        this.recipientUserId = recipientUserId;
    }

    public Long getActorUserId() {
        return actorUserId;
    }

    public void setActorUserId(Long actorUserId) {
        this.actorUserId = actorUserId;
    }

    public String getActorUsername() {
        return actorUsername;
    }

    public void setActorUsername(String actorUsername) {
        this.actorUsername = actorUsername;
    }

    public String getActorAvatar() {
        return actorAvatar;
    }

    public void setActorAvatar(String actorAvatar) {
        this.actorAvatar = actorAvatar;
    }

    public Long getPostId() {
        return postId;
    }

    public void setPostId(Long postId) {
        this.postId = postId;
    }

    public String getType() {
        return type;
    }

    public void setType(String type) {
        this.type = type;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }
}
