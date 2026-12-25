const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');

let isConnectedToMongo = false;

const connectDB = async () => {
  if (process.env.MONGODB_URI) {
    try {
      await mongoose.connect(process.env.MONGODB_URI);
      console.log('MongoDB connected successfully');
      isConnectedToMongo = true;
    } catch (err) {
      console.error('MongoDB connection failed, falling back to local JSON database:', err.message);
      isConnectedToMongo = false;
    }
  } else {
    console.log('No MONGODB_URI provided. Using local JSON database fallback.');
    isConnectedToMongo = false;
  }
};

const getIsConnectedToMongo = () => isConnectedToMongo;

// Simple JSON DB Model implementation to mimic Mongoose
class JsonModel {
  constructor(name) {
    this.name = name;
    this.filePath = path.join(__dirname, '..', 'data', `${name.toLowerCase()}s.json`);
    this.ensureFileExists();
  }

  ensureFileExists() {
    const dir = path.dirname(this.filePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    if (!fs.existsSync(this.filePath)) {
      fs.writeFileSync(this.filePath, JSON.stringify([], null, 2));
    }
  }

  read() {
    this.ensureFileExists();
    try {
      const data = fs.readFileSync(this.filePath, 'utf-8');
      return JSON.parse(data);
    } catch (e) {
      console.error(`Error reading ${this.filePath}, resetting to empty array:`, e);
      return [];
    }
  }

  write(data) {
    this.ensureFileExists();
    fs.writeFileSync(this.filePath, JSON.stringify(data, null, 2));
  }

  async find(query = {}) {
    const items = this.read();
    return items.filter(item => {
      for (let key in query) {
        if (query[key] !== undefined && item[key] !== query[key]) {
          return false;
        }
      }
      return true;
    });
  }

  async findOne(query = {}) {
    const items = this.read();
    return items.find(item => {
      for (let key in query) {
        if (query[key] !== undefined && item[key] !== query[key]) {
          return false;
        }
      }
      return true;
    }) || null;
  }

  async findById(id) {
    const items = this.read();
    return items.find(item => item._id === id) || null;
  }

  async create(data) {
    const items = this.read();
    const newItem = {
      _id: Math.random().toString(36).substring(2, 11),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      ...data
    };
    items.push(newItem);
    this.write(items);
    return newItem;
  }

  async findByIdAndUpdate(id, update, options = { new: true }) {
    const items = this.read();
    const index = items.findIndex(item => item._id === id);
    if (index === -1) return null;
    
    const updatedFields = update.$set ? update.$set : update;
    items[index] = {
      ...items[index],
      ...updatedFields,
      updatedAt: new Date().toISOString()
    };
    this.write(items);
    return items[index];
  }

  async findByIdAndDelete(id) {
    const items = this.read();
    const index = items.findIndex(item => item._id === id);
    if (index === -1) return null;
    const deleted = items.splice(index, 1)[0];
    this.write(items);
    return deleted;
  }

  async deleteMany(query = {}) {
    const items = this.read();
    const remaining = items.filter(item => {
      for (let key in query) {
        if (query[key] !== undefined && item[key] === query[key]) {
          return false;
        }
      }
      return true;
    });
    this.write(remaining);
    return { deletedCount: items.length - remaining.length };
  }
}

// Model builder helper that registers both Mongoose and local models
const models = {};

const defineModel = (name, mongooseSchemaSpec) => {
  // 1. Create standard Mongoose schema
  const schema = new mongoose.Schema(mongooseSchemaSpec, { timestamps: true });
  let mongooseModel;
  
  // 2. Define standard mongoose model compile
  try {
    mongooseModel = mongoose.model(name, schema);
  } catch (e) {
    mongooseModel = mongoose.model(name);
  }

  // 3. Create json file-based model
  const jsonModel = new JsonModel(name);

  // 4. Return wrapper that routes calls based on active database type
  const modelWrapper = {
    find: async (query) => {
      if (getIsConnectedToMongo()) {
        return await mongooseModel.find(query);
      }
      return await jsonModel.find(query);
    },
    findOne: async (query) => {
      if (getIsConnectedToMongo()) {
        return await mongooseModel.findOne(query);
      }
      return await jsonModel.findOne(query);
    },
    findById: async (id) => {
      if (getIsConnectedToMongo()) {
        return await mongooseModel.findById(id);
      }
      return await jsonModel.findById(id);
    },
    create: async (data) => {
      if (getIsConnectedToMongo()) {
        return await mongooseModel.create(data);
      }
      return await jsonModel.create(data);
    },
    findByIdAndUpdate: async (id, update, options) => {
      if (getIsConnectedToMongo()) {
        return await mongooseModel.findByIdAndUpdate(id, update, { new: true, ...options });
      }
      return await jsonModel.findByIdAndUpdate(id, update, options);
    },
    findByIdAndDelete: async (id) => {
      if (getIsConnectedToMongo()) {
        return await mongooseModel.findByIdAndDelete(id);
      }
      return await jsonModel.findByIdAndDelete(id);
    },
    deleteMany: async (query) => {
      if (getIsConnectedToMongo()) {
        return await mongooseModel.deleteMany(query);
      }
      return await jsonModel.deleteMany(query);
    },
    // Expose raw Mongoose model if needed
    mongooseModel
  };

  models[name] = modelWrapper;
  return modelWrapper;
};

module.exports = {
  connectDB,
  getIsConnectedToMongo,
  defineModel,
  models
};
