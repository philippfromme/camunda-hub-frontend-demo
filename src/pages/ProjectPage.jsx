import { Link, useParams } from 'react-router-dom';
import { useProject, useDiagramsByProject } from '../api/queries';

export function ProjectPage() {
  const { projectId } = useParams();
  const { data: project, isLoading: loadingProject } = useProject(projectId);
  const { data: diagrams, isLoading: loadingDiagrams } = useDiagramsByProject(projectId);

  if (loadingProject || loadingDiagrams) {
    return <div className="loading">Loading project…</div>;
  }

  return (
    <div>
      <div className="page-header">
        <Link to="/" className="cds-link">
          ← Projects
        </Link>
        <h2 style={{ marginTop: 8 }}>{project?.name}</h2>
        <p className="page-header-desc">
          {project?.description}
        </p>
      </div>
      <div className="structured-list">
        <div className="structured-list-head">
          <div className="structured-list-row structured-list-row--header">
            <span className="structured-list-cell">Name</span>
            <span className="structured-list-cell">Type</span>
            <span className="structured-list-cell">Updated</span>
          </div>
        </div>
        <div className="structured-list-body">
          {diagrams?.map((diagram) => (
            <Link
              key={diagram.id}
              to={`/diagrams/${diagram.id}`}
              className="structured-list-row structured-list-row--link"
            >
              <span className="structured-list-cell structured-list-cell--name">
                {diagram.name}
              </span>
              <span className="structured-list-cell">
                {diagram.type.toUpperCase()}
              </span>
              <span className="structured-list-cell structured-list-cell--meta">
                {new Date(diagram.updatedAt).toLocaleDateString()}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
