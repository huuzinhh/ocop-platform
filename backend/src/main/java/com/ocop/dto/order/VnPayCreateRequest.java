package com.ocop.dto.order;

import jakarta.validation.constraints.NotBlank;

public class VnPayCreateRequest {

    @NotBlank(message = "Mã đơn hàng không được để trống")
    private String orderCode;

    public VnPayCreateRequest() {}

    public VnPayCreateRequest(String orderCode) {
        this.orderCode = orderCode;
    }

    public String getOrderCode() {
        return orderCode;
    }

    public void setOrderCode(String orderCode) {
        this.orderCode = orderCode;
    }
}
