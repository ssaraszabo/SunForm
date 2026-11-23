package com.sunform.backend.controller;

import com.sunform.backend.dto.DesignVariantRequest;
import com.sunform.backend.dto.DesignVariantResponse;
import com.sunform.backend.service.DesignVariantService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/projects/{projectId}/variants")
public class DesignVariantController {

    private final DesignVariantService service;

    public DesignVariantController(DesignVariantService service) {
        this.service = service;
    }

    @GetMapping
    public List<DesignVariantResponse> list(@PathVariable UUID projectId) {
        return service.findAll(projectId);
    }

    @GetMapping("/{variantId}")
    public DesignVariantResponse get(@PathVariable UUID projectId, @PathVariable UUID variantId) {
        return service.findOne(projectId, variantId);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public DesignVariantResponse create(@PathVariable UUID projectId,
                                        @Valid @RequestBody DesignVariantRequest request) {
        return service.create(projectId, request);
    }

    @PutMapping("/{variantId}")
    public DesignVariantResponse update(@PathVariable UUID projectId,
                                        @PathVariable UUID variantId,
                                        @Valid @RequestBody DesignVariantRequest request) {
        return service.update(projectId, variantId, request);
    }

    @DeleteMapping("/{variantId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable UUID projectId, @PathVariable UUID variantId) {
        service.delete(projectId, variantId);
    }
}