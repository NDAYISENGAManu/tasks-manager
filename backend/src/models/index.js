const sequelize = require('../config/database');

const UserModel = require('./User');
const ProjectModel = require('./Project');
const TaskModel = require('./Task');

// Instantiate models
const User = UserModel(sequelize);
const Project = ProjectModel(sequelize);
const Task = TaskModel(sequelize);

const models = { User, Project, Task };

// Wire up associations
Object.values(models).forEach((model) => {
  if (typeof model.associate === 'function') {
    model.associate(models);
  }
});

module.exports = { sequelize, ...models };
