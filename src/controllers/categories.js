import { getAllCategories, updateCategory, updateCategoryAssignments } from '../models/categories.js';
import { getCategoryById, getProjectsByCategoryId } from '../models/categories.js';
import { getProjectDetails } from '../models/projects.js';
import { getCategoriesByProjectId, createCategory } from '../models/categories.js';
import { body, validationResult } from 'express-validator';

const categoryValidation = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Organization name is required')
    .isLength({ min: 3, max: 150 })
    .withMessage('Category name must be between 3 and 150 characters')
];


const showCategoriesPage = async (req, res) => {
  const categories = await getAllCategories();   
  const title = 'Project Categories';
    
  res.render('categories', { title, categories });
    
};

const showCategoriesDetailsPage = async (req, res) => {
    const categoryId = req.params.id;
    const categories = await getCategoryById(categoryId);
    const projects = await getProjectsByCategoryId(categoryId);

    const title = 'Category Details';
    res.render('category', { title, categories, projects });
    console.log('CATEGORY:', categories);
    console.log('PROJECTS:', projects);
};

const showAssignCategoriesForm = async (req, res) => {
  const projectId = req.params.projectId;
  console.log('PROJECT ID FROM URL:', projectId);
  const projectDetails = await getProjectDetails(projectId);

  console.log('PROJECT DETAILS:', projectDetails);

  const categories = await getAllCategories();
  const assignedCategories = await getCategoriesByProjectId (projectId);
  const title = 'Assign Categories to Project';
  res.render ('assign-categories', {title, projectId, projectDetails, categories, assignedCategories});

};

const processAssignCategoriesForm = async (req, res) => {
  const projectId = req.params.projectId;
  const selectedCategoryIds = req.body.categoryIds || [];
    
    const categoryIdsArray = Array.isArray(selectedCategoryIds) ? selectedCategoryIds : [selectedCategoryIds];
    await updateCategoryAssignments(projectId, categoryIdsArray);
    req.flash('success', 'Categories updated successfully.');
    res.redirect(`/project/${projectId}`);

}

const showNewCategoryForm = async (req, res) => {
  const title = 'Add new category';

  res.render('new-category', {title});
}

const processNewCategoryForm = async (req, res) => {

  const results = validationResult(req);
    if (!results.isEmpty()) {
        results.array().forEach((error) => {
            req.flash('error', error.msg);
        });
        return res.redirect('/new-category');
    } 

  const {name} = req.body;

  try {
    const newCategoryId = await createCategory(name);

    req.flash ('success', 'Category created successfully!');
    res.redirect(`/category/${newCategoryId}`);
    } catch (error) {
        console.error('Error creating new category:', error);
        req.flash('error', 'There was an error creating the category.');
        res.redirect('/new-category');
    }
    console.log("Form data:", req.body);

}

const showEditCategoryForm = async (req, res) => {
  const categoryId = req.params.id;
  const categoryDetails = await getCategoryById(categoryId);

  const title = 'Category Edit Form';

  res.render('edit-category', {categoryDetails, title});
}

const processEditCategoryForm = async (req, res) => {
  const categoryId = req.params.id;
  const {name} = req.body;

  const results = validationResult(req);
  if (!results.isEmpty()) {
    // Validation failed - loop through errors
    results.array().forEach((error) => {
        req.flash('error', error.msg);
    });

    // Redirect back to the new organization form
    return res.redirect('/edit-category/' + req.params.id);
  }

  await updateCategory(categoryId, name);
  req.flash('success', 'Category updated successfully!');
  res.redirect(`/category/${categoryId}`);
}

export { showCategoriesPage, 
  showCategoriesDetailsPage, 
  showAssignCategoriesForm, 
  processAssignCategoriesForm, 
  showNewCategoryForm, 
  processNewCategoryForm, 
  categoryValidation,
  showEditCategoryForm,
  processEditCategoryForm
};