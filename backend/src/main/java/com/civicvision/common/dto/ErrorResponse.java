package com.civicvision.common.dto;

import java.time.OffsetDateTime;

public class ErrorResponse {
    private boolean success;
    private String message;
    private OffsetDateTime timestamp;

    public ErrorResponse() {}

    public ErrorResponse(boolean success, String message, OffsetDateTime timestamp) {
        this.success = success;
        this.message = message;
        this.timestamp = timestamp != null ? timestamp : OffsetDateTime.now();
    }

    public boolean isSuccess() { return success; }
    public void setSuccess(boolean success) { this.success = success; }
    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }
    public OffsetDateTime getTimestamp() { return timestamp; }
    public void setTimestamp(OffsetDateTime timestamp) { this.timestamp = timestamp; }

    public static ErrorResponse of(String message) {
        return new ErrorResponse(false, message, OffsetDateTime.now());
    }
}
