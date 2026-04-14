import { Link } from 'react-router-dom';
import { useProjects } from '../api/queries';

export function HomePage() {
  const { data: projects, isLoading, error } = useProjects();

  if (isLoading) return <div className="loading">Loading projects…</div>;
  if (error) return <div className="error-msg">Failed to load projects: {error.message}</div>;

  return (
    <div>
      <div className="page-header">
        <h2>Projects</h2>
      </div>
      <div className="structured-list">
        <div className="structured-list-head">
          <div className="structured-list-row structured-list-row--header">
            <span className="structured-list-cell">Name</span>
            <span className="structured-list-cell">Description</span>
            <span className="structured-list-cell">Collaborators</span>
            <span className="structured-list-cell">Updated</span>
          </div>
        </div>
        <div className="structured-list-body">
          {projects.map((project) => (
            <Link
              key={project.id}
              to={`/projects/${project.id}`}
              className="structured-list-row structured-list-row--link"
            >
              <span className="structured-list-cell structured-list-cell--name">
                {project.name}
              </span>
              <span className="structured-list-cell structured-list-cell--desc">
                {project.description}
              </span>
              <span className="structured-list-cell">
                {project.collaborators.length}
              </span>
              <span className="structured-list-cell structured-list-cell--meta">
                {new Date(project.updatedAt).toLocaleDateString()}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
