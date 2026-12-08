import { addVolunteer, removeVolunteer } from "../models/volunteers.js";

const joinProject = async (req, res) => {
    const projectId = req.params.id;
    const userId = req.session.user.user_id;
    try {
        await addVolunteer(projectId, userId);

        return res.redirect(`/project/${projectId}`);
    } catch (error) {
        console.error('Error joining project:', error);
        return res.status(500).render('errors/500');
    }

}

const leaveProject = async (req, res) => {
    const projectId = req.params.id;
    const userId = req.session.user.user_id;
    try {
        await removeVolunteer(projectId, userId);

        return res.redirect(`/project/${projectId}`);
    } catch (error) {
        console.error('Error leaving project:', error);
        return res.status(500).render('errors/500');
    }
}

export { joinProject, leaveProject};
