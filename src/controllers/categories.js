import { getAllCategories, updateCategoryAssignments } from '../models/categories.js';
import { getCategoryById, getProjectsByCategoryId } from '../models/categories.js';
import { getProjectDetails } from '../models/projects.js';
import { getCategoriesByProjectId } from '../models/categories.js';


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

export { showCategoriesPage, showCategoriesDetailsPage, showAssignCategoriesForm, processAssignCategoriesForm};