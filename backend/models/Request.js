'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Request extends Model {
    static associate(models) {
      // Define associations here
      // Request.belongsTo(models.User, { foreignKey: 'userId' });
      // Request.belongsTo(models.Asset, { foreignKey: 'assetId' });
    }
  }
  
  Request.init({
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    status: {
      type: DataTypes.ENUM('pending', 'approved', 'rejected', 'completed'),
      defaultValue: 'pending',
    },
    requestDate: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
    // Add more fields as needed
  }, {
    sequelize,
    modelName: 'Request',
    tableName: 'Requests',
    timestamps: true,
  });

  return Request;
};
