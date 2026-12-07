import db from './db.js'

const getAllCategories = async()=>{
    const query = `
        SELECT category_id, category_name
        FROM public.categories;
    `;

    const result = await db.query(query);

    return result.rows;
}

const getCategoryById = async (categoryId) => {
    const query = `
        SELECT category_id, category_name
        FROM public.categories
        WHERE category_id = $1;
    `;
    
    const queryParams = [categoryId];
    const result = await db.query(query, queryParams);

    return result.rows[0];
}

const getCategoriesByProjectId = async (projectId) => {
    const query = `
        SELECT c.category_id, c.category_name
        FROM categories as c
        JOIN project_categories as pc ON c.category_id = pc.category_id
        WHERE pc.project_id = $1;
    `;

    const queryParams = [projectId];
    const result = await db.query(query, queryParams);

    return result.rows;
}

const getProjectsByCategoryId = async (categoryId) => {
    const query = `
        SELECT sp.project_id, 
        sp.title, 
        sp.description, 
        sp.location, 
        sp.start_date, 
        sp.organizations_id
        FROM public.serviceProjects AS sp
        INNER JOIN public.project_categories AS pc
        ON sp.project_id = pc.project_id
        WHERE pc.category_id = $1;
    `;

    const queryParams = [categoryId];
    const result = await db.query(query, queryParams);

    return result.rows;
};

const assignCategoryToProject = async (projectId, categoryId) => {
    const query = `
        INSERT INTO project_categories (project_id, category_id)
        VALUES ($1, $2)
    `
    const queryParams = [projectId, categoryId];
    await db.query(query,queryParams);
}; 

const updateCategoryAssignments = async (projectId, categoryIds) => {
    console.log('PROJECT ID:', projectId);
    console.log('CATEGORY IDS:', categoryIds);

    const query = `
        DELETE FROM project_categories 
        WHERE project_id = $1;
    `;

    await db.query(query, [projectId]);

    for (const categoryId of categoryIds) {
        console.log('INSERTING:', { projectId, categoryId });
        await assignCategoryToProject(projectId, categoryId);
    }
};

const createCategory = async (category_name) => {
    const query = `
        INSERT INTO categories (category_name)
        VALUES ($1)
        RETURNING category_id
    `
    
    const result = await db.query (query, [category_name]);

    if (result.rows.length === 0) {
        throw new Error('Failed to create category');
    }

    if (process.env.ENABLE_SQL_LOGGING === 'true') {
        console.log('Created new category with ID:', result.rows[0].category_id);
    }

    return result.rows[0].category_id;
}

const updateCategory = async (categoryId, category_name) => {
    const query = `
        UPDATE categories 
        SET category_name = $1
        WHERE category_id = $2
        RETURNING category_id;
    `;

    const queryParams = [category_name, categoryId];
    const result = await db.query(query, queryParams);

    if (result.rows.length === 0) {
        throw new Error('Category not found');
    }

    if (process.env.ENABLE_SQL_LOGGING === 'true') {
        console.log('Updated category with ID:', categoryId);
    }
    return result.rows[0].category_id;
}

export {getAllCategories, getCategoryById, getCategoriesByProjectId, getProjectsByCategoryId, updateCategoryAssignments, createCategory, updateCategory};