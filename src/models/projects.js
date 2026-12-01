import db from './db.js'

const getAllProjects = async() => {
    const query = `
        SELECT 
            sp.project_id, 
            sp.title, 
            sp.description, 
            sp.location, 
            sp.start_date, 
            sp.organizations_id,
            o.name AS organization_name
        FROM public.serviceProjects AS sp
        INNER JOIN public.organization AS o 
        ON sp.organizations_id = o.organization_id
    `;

    const result = await db.query(query);

    return result.rows;
};

const getProjectsByOrganizationId = async (organizationId) => {
      const query = `
        SELECT
            sp.project_id,
            sp.organizations_id AS organization_id,
            sp.title,
            sp.description,
            sp.location,
            sp.start_date AS date
        FROM public.serviceProjects AS sp
        WHERE sp.organizations_id = $1
        ORDER BY sp.start_date;
      `;
      
      const queryParams = [organizationId];
      const result = await db.query(query, queryParams);

      return result.rows;
};

const getUpcomingProjects = async (number_of_projects) => {
    const query = `
        SELECT 
            sp.project_id,
            sp.title,
            sp.description,
            sp.location,
            sp.start_date, 
            sp.organizations_id,
            o.name AS organization_name
        FROM public.serviceProjects AS sp
        INNER JOIN public.organization AS o 
        ON sp.organizations_id = o.organization_id
        WHERE sp.start_date >= CURRENT_DATE
        ORDER BY sp.start_date ASC
        LIMIT $1
    `;

    const result = await db.query(query, [number_of_projects]);
    return result.rows;
}

const getProjectDetails = async (id) => {
    const query = `
        SELECT
            sp.project_id,
            sp.title,
            sp.description,
            sp.location,
            sp.start_date,
            sp.organizations_id AS organization_id,
            o.name AS organization_name
        FROM public.serviceProjects AS sp
        INNER JOIN public.organization AS o 
        ON sp.organizations_id = o.organization_id
        WHERE sp.project_id = $1
    `;

    const result = await db.query(query, [id]);
    console.log('PROJECT QUERY RESULT:', result.rows);
    return result.rows[0];
}

const createProject = async (title, description, location, start_date, organizations_id) => {
    const query = `
        INSERT INTO serviceProjects (title, description, location, start_date, organizations_id)
        VALUES
            ($1, $2, $3, $4, $5)
        RETURNING project_id
    `

    const queryParams = [title, description, location, start_date, organizations_id];
    const result = await db.query(query, queryParams);
    
    if (result.rows.length === 0) {
        throw new Error('Failed to create project');
    }

    if (process.env.ENABLE_SQL_LOGGING === 'true') {
        console.log('Created new project with ID:', result.rows[0].project_id);
    }

    return result.rows[0].project_id;
};

const updateProject = async (projectId, title, description, location, start_date, organizations_id) => {
  const query = `
    UPDATE serviceProjects
    SET title= $1, description= $2, location= $3, start_date= $4, organizations_id= $5
    WHERE project_id= $6
    RETURNING project_id;
  `

  const queryParams = [title, description, location, start_date, organizations_id, projectId];
  const result = await db.query(query,queryParams);

  if (result.rows.length === 0) {
    throw new Error('Organization not found');
  }

  if (process.env.ENABLE_SQL_LOGGING === 'true') {
    console.log('Updated project with ID:', projectId);
  }

  return result.rows[0].project_id;
}

export {getAllProjects, getProjectsByOrganizationId, getUpcomingProjects, getProjectDetails, createProject, updateProject};