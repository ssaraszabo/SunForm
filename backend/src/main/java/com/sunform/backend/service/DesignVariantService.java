package com.sunform.backend.service;

import com.sunform.backend.dto.DesignVariantRequest;
import com.sunform.backend.dto.DesignVariantResponse;
import com.sunform.backend.entity.DesignVariant;
import com.sunform.backend.entity.Project;
import com.sunform.backend.exception.ResourceNotFoundException;
import com.sunform.backend.repository.DesignVariantRepository;
import com.sunform.backend.repository.ProjectRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
public class DesignVariantService {

    private final DesignVariantRepository variantRepository;
    private final ProjectRepository projectRepository;

    public DesignVariantService(DesignVariantRepository variantRepository,
                                ProjectRepository projectRepository) {
        this.variantRepository = variantRepository;
        this.projectRepository = projectRepository;
    }

    @Transactional(readOnly = true)
    public List<DesignVariantResponse> findAll(UUID projectId) {
        requireProject(projectId);
        return variantRepository.findByProjectIdOrderByVersionNumberAsc(projectId)
                .stream()
                .map(DesignVariantResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public DesignVariantResponse findOne(UUID projectId, UUID variantId) {
        return DesignVariantResponse.from(requireVariant(projectId, variantId));
    }

    @Transactional
    public DesignVariantResponse create(UUID projectId, DesignVariantRequest request) {
        Project project = requireProject(projectId);

        int nextVersion = variantRepository
                .findFirstByProjectIdOrderByVersionNumberDesc(projectId)
                .map(v -> v.getVersionNumber() + 1)
                .orElse(1);

        DesignVariant variant = new DesignVariant(
                project,
                request.name(),
                request.description(),
                nextVersion,
                request.geometry(),
                request.settings()
        );
        return DesignVariantResponse.from(variantRepository.save(variant));
    }

    @Transactional
    public DesignVariantResponse update(UUID projectId, UUID variantId, DesignVariantRequest request) {
        DesignVariant variant = requireVariant(projectId, variantId);
        variant.setName(request.name());
        variant.setDescription(request.description());
        variant.setGeometry(request.geometry());
        variant.setSettings(request.settings());
        return DesignVariantResponse.from(variant); // saved automatically at commit
    }

    @Transactional
    public void delete(UUID projectId, UUID variantId) {
        variantRepository.delete(requireVariant(projectId, variantId));
    }

    private Project requireProject(UUID projectId) {
        return projectRepository.findById(projectId)
                .orElseThrow(() -> new ResourceNotFoundException("Project not found: " + projectId));
    }

    private DesignVariant requireVariant(UUID projectId, UUID variantId) {
        return variantRepository.findByIdAndProjectId(variantId, projectId)
                .orElseThrow(() -> new ResourceNotFoundException("Design variant not found: " + variantId));
    }
}