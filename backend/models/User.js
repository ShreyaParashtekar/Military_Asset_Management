  'use strict';
  const {
    Model
  } = require('sequelize');
  module.exports = (sequelize, DataTypes) => {
    class User extends Model {
      /**
       * Helper method for defining associations.
       * This method is not a part of Sequelize lifecycle.
       * The `models/index` file will call this method automatically.
       */
      static associate(models) {
        this.hasMany(models.Asset, {
      foreignKey: 'userId',
      as: 'assets'
    });
      }
    }
    User.init({
      username: DataTypes.STRING,
      email: DataTypes.STRING,
      password: DataTypes.STRING,
      role: DataTypes.STRING,
      isActive: DataTypes.BOOLEAN
    }, {
      sequelize,
      modelName: 'User',
    });
    return User;
  };