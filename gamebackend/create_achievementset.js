const { MongoClient } = require('mongodb');
require('dotenv').config();

// MongoDB连接配置
const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017';
const dbName = 'animalgame';
const collectionName = 'achievementset';

// 成就活动数据
const achievementData = [
  {
    name: "自然打卡·滨海共栖花园",
    description: "出门调查持续的自然发现",
    type: "联合发起",
    location: {
      address: "广东省深圳市南山区滨海大道",
      coordinates: null // 可以后续添加经纬度
    },
    duration: {
      startDate: new Date("2025-07-07"),
      endDate: new Date("2026-07-07")
    },
    statistics: {
      participants: 421,
      records: 349
    },
    status: "active",
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    name: "北京师范大学南山附属学校共栖花园",
    description: "出门调查记录深圳原住民",
    type: "联合发起",
    location: {
      address: "广东省深圳市南山区北京师范大学南山附属学校",
      coordinates: null
    },
    duration: {
      startDate: new Date("2025-06-26"),
      endDate: new Date("2025-12-31")
    },
    statistics: {
      participants: 216,
      records: 483
    },
    status: "active",
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    name: "四海社区人与自然共栖花园",
    description: "出门调查记录深圳原住民",
    type: "联合发起",
    location: {
      address: "广东省深圳市南山区四海小区西南门",
      coordinates: null
    },
    duration: {
      startDate: new Date("2025-06-26"),
      endDate: new Date("2025-12-31")
    },
    statistics: {
      participants: 58,
      records: 356
    },
    status: "active",
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    name: "深圳小梅沙生态公园公民科学计划",
    description: "出门调查公园生物与通道调查",
    type: "联合发起",
    location: {
      address: "广东省深圳市盐田区小梅沙",
      coordinates: null
    },
    duration: {
      startDate: new Date("2025-08-09"),
      endDate: new Date("2026-07-31")
    },
    statistics: {
      participants: 51,
      records: 310
    },
    status: "active",
    createdAt: new Date(),
    updatedAt: new Date()
  }
];

async function createAchievementSetCollection() {
  const client = new MongoClient(uri);
  
  try {
    // 连接到MongoDB
    await client.connect();
    console.log('成功连接到MongoDB');
    
    const db = client.db(dbName);
    
    // 检查集合是否已存在
    const collections = await db.listCollections({ name: collectionName }).toArray();
    if (collections.length > 0) {
      console.log(`集合 ${collectionName} 已存在，将删除并重新创建`);
      await db.collection(collectionName).drop();
    }
    
    // 创建集合
    const collection = db.collection(collectionName);
    
    // 插入数据
    const result = await collection.insertMany(achievementData);
    console.log(`成功插入 ${result.insertedCount} 条记录到 ${collectionName} 集合`);
    
    // 创建索引以提高查询性能
    await collection.createIndex({ name: 1 }, { unique: true });
    await collection.createIndex({ "location.address": 1 });
    await collection.createIndex({ status: 1 });
    await collection.createIndex({ "duration.startDate": 1, "duration.endDate": 1 });
    
    console.log('成功创建索引');
    
    // 验证数据
    const count = await collection.countDocuments();
    console.log(`集合中共有 ${count} 条记录`);
    
    // 显示插入的数据
    const documents = await collection.find({}).toArray();
    console.log('\n插入的数据:');
    documents.forEach((doc, index) => {
      console.log(`${index + 1}. ${doc.name}`);
      console.log(`   描述: ${doc.description}`);
      console.log(`   地址: ${doc.location.address}`);
      console.log(`   时间: ${doc.duration.startDate.toISOString().split('T')[0]} 至 ${doc.duration.endDate.toISOString().split('T')[0]}`);
      console.log(`   参与人数: ${doc.statistics.participants}人`);
      console.log(`   记录数: ${doc.statistics.records}条`);
      console.log('');
    });
    
  } catch (error) {
    console.error('操作失败:', error);
  } finally {
    await client.close();
    console.log('MongoDB连接已关闭');
  }
}

// 运行脚本
createAchievementSetCollection();