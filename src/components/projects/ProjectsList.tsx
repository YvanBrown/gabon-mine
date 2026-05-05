import { Project } from '@/types/project';
import { ProjectCard } from './ProjectCard';

interface ProjectsListProps {
  data: Project[];
}

export const ProjectsList = ({ data }: ProjectsListProps) => (
  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
    {data.map((project) => (
      <ProjectCard key={project.id} project={project} />
    ))}
  </div>
);
