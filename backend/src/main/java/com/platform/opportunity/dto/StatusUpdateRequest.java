package com.platform.opportunity.dto;

import jakarta.validation.constraints.NotBlank;

public class StatusUpdateRequest {

    @NotBlank(message = "Status cannot be blank")
    private String status;

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
}
