package com.sunform.backend.dto;

import com.sunform.backend.entity.DesignVariant;

import java.time.Instant;
import java.util.UUID;

public record DesignVariantResponse(
        UUID id,
        UUID projectId,
        String name,
        String description,
        Integer versionNumber,
        String geometry,
        String settings,
        Instant createdAt,
        Instant updatedAt
) {
    public static DesignVariantResponse from(DesignVariant v) {
        return new DesignVariantResponse(
                v.getId(),
                v.getProject().getId(),
                v.getName(),
                v.getDescription(),
                v.getVersionNumber(),
                v.getGeometry(),
                v.getSettings(),
                v.getCreatedAt(),
                v.getUpdatedAt()
        );
    }
}