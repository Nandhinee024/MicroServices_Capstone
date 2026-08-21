package com.social.like.dto;

public class LikeStatusResponse {

    private Long postId;
    private Long likeCount;
    private boolean likedByCurrentUser;
    private String message;

    public LikeStatusResponse() {
    }

    public LikeStatusResponse(Long postId, Long likeCount, boolean likedByCurrentUser, String message) {
        this.postId = postId;
        this.likeCount = likeCount;
        this.likedByCurrentUser = likedByCurrentUser;
        this.message = message;
    }

    public Long getPostId() {
        return postId;
    }

    public void setPostId(Long postId) {
        this.postId = postId;
    }

    public Long getLikeCount() {
        return likeCount;
    }

    public void setLikeCount(Long likeCount) {
        this.likeCount = likeCount;
    }

    public boolean isLikedByCurrentUser() {
        return likedByCurrentUser;
    }

    public void setLikedByCurrentUser(boolean likedByCurrentUser) {
        this.likedByCurrentUser = likedByCurrentUser;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }
}
