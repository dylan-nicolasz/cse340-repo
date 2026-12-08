import { getAllProjects } from '../models/projects.js';
import {getUpcomingProjects} from '../models/projects.js';
import {getProjectDetails, createProject, updateProject} from '../models/projects.js';
import {getCategoriesByProjectId} from '../models/categories.js';
import { getAllOrganizations } from '../models/organizations.js';
import { body, validationResult } from 'express-validator';
import { getProjectsByUserId } from '../models/volunteers.js';

const projectValidation = [
    body('title')
        .trim()
        .notEmpty()
        .withMessage('Project title is required')
        .isLength({ min: 3, max: 200 })
        .withMessage('Project title must be between 3 and 200 characters'),

    body('description')
        .trim()
        .notEmpty()
        .withMessage('Project description is required')
        .isLength({ max: 1000 })
        .withMessage('Project description cannot exceed 1000 characters'),

    body('location')
        .trim()
        .notEmpty()
        .withMessage('Location is required'),

    body('start_date')
        .notEmpty()
        .withMessage('Date is required')
        .isISO8601()
        .withMessage('Date must be a valid date format'),

    body('organizations_id')
        .notEmpty()
        .withMessage('Organization is required')
        .isInt()
        .withMessage('Organization must be a valid integer')
];

let number_of_upcoming_projects = 5;

const showProjectsPage = async (req, res) => {
    const projects = await getUpcomingProjects(number_of_upcoming_projects);

    const title = 'Upcoming Service Projects';
    res.render('projects', { title, projects});
};

const showProjectDetailsPage = async (req, res) => {
    const projectId = req.params.id;
    const projectDetails = await getProjectDetails(projectId);
    const categories = await getCategoriesByProjectId(projectId);
    const role_name = req.session.user?.role_name;
    const isLoggedIn = Boolean(req.session.user);
    let isVolunteer = false;

    if (isLoggedIn) {
        const userId = req.session.user.user_id;
        const userProjects = await getProjectsByUserId(userId);

        isVolunteer = userProjects.some(project =>
            Number(project.project_id) === Number(projectId)
        );
    }

    const title = 'Project Details';
    res.render('project', { title, projectDetails, categories, isLoggedIn, isVolunteer, role_name });
};

const showNewProjectForm = async (req, res) => {
    const organizationMenu = await getAllOrganizations();
    const title = 'Add new Service Project';

    res.render ('new-project', {title, organizationMenu});
}

const processNewProjectForm = async (req, res) => {

    const errors = validationResult(req);
    if (!errors.isEmpty()) {

        errors.array().forEach((error) => {
            req.flash('error', error.msg);
        });

        return res.redirect('/new-project');
    }

    const {organizations_id, title, description, location, start_date} = req.body;

    try {
        const newProjectId = await createProject(title, description, location, start_date, organizations_id);

        req.flash('success', 'New service project created successfully!');
        res.redirect(`/project/${newProjectId}`);
    } catch (error) {
        console.error('Error creating new project:', error);
        req.flash('error', 'There was an error creating the service project.');
        res.redirect('/new-project');
    }
    console.log("Form data:", req.body);
}

const showEditProjectForm = async (req, res) => {
    const projectId = req.params.id;
    const projectDetails = await getProjectDetails(projectId);
    const organizations = await getAllOrganizations();

    const title = "Edit Project Form";
    res.render('edit-project', {projectDetails, organizations, title});
}

const processEditProjectForm = async (req, res) => {
    const projectId = req.params.id;
    const {title, description, location, start_date, organizations_id} = req.body;

    const results = validationResult(req);
    if (!results.isEmpty()) {
        results.array().forEach((error) => {
            req.flash('error', error.msg);
        });

        return res.redirect('/edit-project/' + req.params.id);
    }

    await updateProject(projectId, title, description, location, start_date, organizations_id);
    req.flash('success', 'Project updated successfully!');
    res.redirect(`/project/${projectId}`);
}

export { showProjectsPage, showProjectDetailsPage, showNewProjectForm, processNewProjectForm, projectValidation, showEditProjectForm, processEditProjectForm};