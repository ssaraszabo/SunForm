package com.sunform.backend.service;

import com.sunform.backend.dto.ProjectRequest;
import com.sunform.backend.dto.ProjectResponse;
import com.sunform.backend.entity.Project;
import com.sunform.backend.exception.ResourceNotFoundException;
import com.sunform.backend.repository.DesignVariantRepository;
import com.sunform.backend.repository.ProjectRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
public class ProjectService {

    private final ProjectRepository projectRepository;
    private final DesignVariantRepository variantRepository;

    public ProjectService(ProjectRepository projectRepository,
                          DesignVariantRepository variantRepository) {
        this.projectRepository = projectRepository;
        this.variantRepository = variantRepository;
    }

    @Transactional(readOnly = true)
    public List<ProjectResponse> findAll() {
        return projectRepository.findAllByOrderByUpdatedAtDesc()
                .stream()
                .map(ProjectResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public ProjectResponse findOne(UUID id) {
        return ProjectResponse.from(require(id));
    }

    @Transactional
    public ProjectResponse create(ProjectRequest request) {
        Project project = new Project(request.name(), request.description());
        return ProjectResponse.from(projectRepository.save(project));
    }

    @Transactional
    public ProjectResponse update(UUID id, ProjectRequest request) {
        Project project = require(id);
        project.setName(request.name());
        project.setDescription(request.description());
        return ProjectResponse.from(project); // saved automatically at commit
    }

    @Transactional
    public void delete(UUID id) {
        Project project = require(id);
        variantRepository.deleteByProjectId(id); // variants reference the project, so remove them first
        projectRepository.delete(project);
    }

    private Project require(UUID id) {
        return projectRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Project not found: " + id));
    }
}