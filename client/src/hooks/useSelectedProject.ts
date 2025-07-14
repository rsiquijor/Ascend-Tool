import { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import { useQuery } from '@tanstack/react-query';
import type { Project } from '@shared/schema';

export function useSelectedProject() {
  const [location] = useLocation();
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  // Get project ID from URL params or localStorage
  const urlParams = new URLSearchParams(location.split('?')[1] || '');
  const projectIdFromUrl = urlParams.get('project');

  const { data: projects } = useQuery({
    queryKey: ["/api/projects"],
  });

  useEffect(() => {
    let project: Project | null = null;

    // First try to get project from URL parameter
    if (projectIdFromUrl && projects) {
      project = projects.find((p: Project) => p.id.toString() === projectIdFromUrl) || null;
    }

    // If no URL param, try localStorage
    if (!project) {
      try {
        const storedProject = localStorage.getItem('selectedProject');
        if (storedProject) {
          const parsed = JSON.parse(storedProject);
          // Verify project still exists in current projects list
          if (projects && projects.find((p: Project) => p.id === parsed.id)) {
            project = parsed;
          }
        }
      } catch (e) {
        console.warn('Failed to parse stored project:', e);
        localStorage.removeItem('selectedProject');
      }
    }

    // If we have projects but no selected project, select the first one
    if (!project && projects && projects.length > 0) {
      project = projects[0];
    }

    // Update localStorage if we have a project
    if (project) {
      localStorage.setItem('selectedProject', JSON.stringify(project));
    }

    setSelectedProject(project);
  }, [projectIdFromUrl, projects]);

  const selectProject = (project: Project) => {
    setSelectedProject(project);
    localStorage.setItem('selectedProject', JSON.stringify(project));
  };

  return {
    selectedProject,
    selectProject,
    projects: projects || [],
    hasProjects: (projects?.length || 0) > 0
  };
}