import db from './db.js';

const addVolunteer = async (projectId, userId) => {
    const query = `
        INSERT INTO volunteers (project_id, user_id)
        VALUES ($1, $2)
        RETURNING project_id, user_id;
    `

    const queryParams = [projectId, userId];
    const result = await db.query (query, queryParams);

    return result.rows [0];
}

const removeVolunteer = async (projectId, userId) => {
    const query = `
        DELETE FROM volunteers
        WHERE project_id = $1
        AND user_id = $2
        RETURNING project_id, user_id;
    `

    const queryParams = [projectId, userId];
    const result = await db.query(query, queryParams);

    return result.rows[0];
}

const getProjectsByUserId = async (userId) => {
    const query = `
        SELECT 
            sp.project_id,
            sp.title,
            sp.description,
            sp.location,
            sp.start_date
        FROM volunteers AS v
        INNER JOIN serviceProjects AS sp
            ON v.project_id = sp.project_id
        WHERE v.user_id = $1
        ORDER BY sp.start_date;
    `
    const result = await db.query(query, [userId]);
    return result.rows;
}

export { addVolunteer,
    removeVolunteer,
    getProjectsByUserId
}
