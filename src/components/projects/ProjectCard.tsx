import { Project } from '@/types/project';

interface ProjectCardProps {
  project: Project;
}

export const ProjectCard = ({ project }: ProjectCardProps) => (
  <div className="bg-white rounded-xl shadow p-4 flex flex-col gap-2 border border-gray-100">
    <h3 className="font-bold text-lg text-orange-700">{project.name}</h3>
    <div className="text-sm text-gray-500">Code: {project.code}</div>
    <div className="text-sm">Permis: {project.permits.join(', ')}</div>
    <div className="text-sm">Surface: {project.surface} km²</div>
    <div className="text-sm">Produits: {project.products.join(', ')}</div>
  </div>
);
