module.exports = (models) => {
    const ITTeam = models.ITTeam || models.it_teams;
    const ITTeamMember = models.ITTeamMember || models.it_team_members;
    const User = models.User || models.users;

    // List teams
    const listTeams = async (req, res, next) => {
        try {
            const { is_active } = req.query;
            const where = {};

            if (is_active !== undefined) {
                where.is_active = is_active === 'true';
            }

            const teams = await ITTeam.findAll({
                where,
                include: [
                    { model: User, as: 'teamLead', attributes: ['id', 'name', 'email'] },
                    {
                        model: ITTeamMember,
                        as: 'members',
                        include: [{ model: User, as: 'user', attributes: ['id', 'name', 'email'] }]
                    }
                ],
                order: [['team_name', 'ASC']]
            });

            res.json(teams);
        } catch (error) {
            next(error);
        }
    };

    // Create team
    const createTeam = async (req, res, next) => {
        try {
            const { team_name, team_lead_id, description } = req.body;

            const team = await ITTeam.create({
                team_name,
                team_lead_id,
                description
            });

            // If team lead specified, add as member
            if (team_lead_id) {
                await ITTeamMember.create({
                    team_id: team.id,
                    user_id: team_lead_id,
                    role: 'lead'
                });
            }

            const fullTeam = await ITTeam.findByPk(team.id, {
                include: [
                    { model: User, as: 'teamLead', attributes: ['id', 'name', 'email'] },
                    {
                        model: ITTeamMember,
                        as: 'members',
                        include: [{ model: User, as: 'user', attributes: ['id', 'name', 'email'] }]
                    }
                ]
            });

            res.status(201).json(fullTeam);
        } catch (error) {
            next(error);
        }
    };

    // Update team
    const updateTeam = async (req, res, next) => {
        try {
            const { id } = req.params;
            const { team_name, team_lead_id, description, is_active } = req.body;

            const team = await ITTeam.findByPk(id);
            if (!team) {
                return res.status(404).json({ message: 'Team không tồn tại' });
            }

            await team.update({ team_name, team_lead_id, description, is_active });
            res.json(team);
        } catch (error) {
            next(error);
        }
    };

    // Delete team
    const deleteTeam = async (req, res, next) => {
        try {
            const { id } = req.params;

            const team = await ITTeam.findByPk(id);
            if (!team) {
                return res.status(404).json({ message: 'Team không tồn tại' });
            }

            await team.update({ is_active: false });
            res.json({ message: 'Team đã được xóa' });
        } catch (error) {
            next(error);
        }
    };

    // Add member to team
    const addMember = async (req, res, next) => {
        try {
            const { id } = req.params;
            const { user_id, role } = req.body;

            const team = await ITTeam.findByPk(id);
            if (!team) {
                return res.status(404).json({ message: 'Team không tồn tại' });
            }

            const member = await ITTeamMember.create({
                team_id: id,
                user_id,
                role: role || 'member'
            });

            const fullMember = await ITTeamMember.findByPk(member.id, {
                include: [{ model: User, as: 'user', attributes: ['id', 'name', 'email'] }]
            });

            res.status(201).json(fullMember);
        } catch (error) {
            next(error);
        }
    };

    // Remove member from team
    const removeMember = async (req, res, next) => {
        try {
            const { id, userId } = req.params;

            const member = await ITTeamMember.findOne({
                where: { team_id: id, user_id: userId }
            });

            if (!member) {
                return res.status(404).json({ message: 'Member không tồn tại trong team' });
            }

            await member.destroy();
            res.json({ message: 'Member đã được xóa khỏi team' });
        } catch (error) {
            next(error);
        }
    };

    return {
        listTeams,
        createTeam,
        updateTeam,
        deleteTeam,
        addMember,
        removeMember
    };
};
