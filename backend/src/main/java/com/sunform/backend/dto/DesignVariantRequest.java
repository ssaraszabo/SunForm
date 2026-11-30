package com.sunform.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record DesignVariantRequest(
        @NotBlank @Size(max = 150) String name,
        String description,
        String geometry,
        String settings
) {
}