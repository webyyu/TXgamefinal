const EndingPhoto = require('../models/endingPhotoModel');

// 获取用户的结局图片列表
const getUserEndingPhotos = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const userId = req.user._id;

    const result = await EndingPhoto.getUserEndingPhotos(userId, {
      page: parseInt(page),
      limit: parseInt(limit)
    });

    res.json({
      success: true,
      data: {
        userId: userId,
        endingPhotos: result.photos,
        pagination: result.pagination
      }
    });

  } catch (error) {
    console.error('获取用户结局图片列表错误:', error);
    res.status(500).json({
      success: false,
      message: '获取结局图片列表失败'
    });
  }
};

// 根据ID获取结局图片详情
const getEndingPhotoById = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;

    const endingPhoto = await EndingPhoto.findOne({ _id: id, userId })
      .populate('userId', 'phone username');

    if (!endingPhoto) {
      return res.status(404).json({
        success: false,
        message: '结局图片不存在或无权访问'
      });
    }

    res.json({
      success: true,
      data: {
        endingPhoto
      }
    });

  } catch (error) {
    console.error('获取结局图片详情错误:', error);
    res.status(500).json({
      success: false,
      message: '获取结局图片详情失败'
    });
  }
};

// 删除结局图片
const deleteEndingPhoto = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;

    const endingPhoto = await EndingPhoto.findOne({ _id: id, userId });

    if (!endingPhoto) {
      return res.status(404).json({
        success: false,
        message: '结局图片不存在或无权访问'
      });
    }

    await EndingPhoto.findByIdAndDelete(id);

    res.json({
      success: true,
      message: '结局图片删除成功'
    });

  } catch (error) {
    console.error('删除结局图片错误:', error);
    res.status(500).json({
      success: false,
      message: '删除结局图片失败'
    });
  }
};

// 获取用户结局图片统计信息
const getUserEndingPhotoStats = async (req, res) => {
  try {
    const userId = req.user._id;

    const stats = await EndingPhoto.aggregate([
      { $match: { userId: userId } },
      {
        $group: {
          _id: '$ending',
          count: { $sum: 1 },
          latestCreated: { $max: '$createdTime' }
        }
      },
      { $sort: { latestCreated: -1 } }
    ]);

    const total = await EndingPhoto.countDocuments({ userId });

    const endingStats = {};
    stats.forEach(stat => {
      endingStats[stat._id] = {
        count: stat.count,
        latestCreated: stat.latestCreated
      };
    });

    res.json({
      success: true,
      data: {
        total,
        endingStats
      }
    });

  } catch (error) {
    console.error('获取用户结局图片统计错误:', error);
    res.status(500).json({
      success: false,
      message: '获取统计信息失败'
    });
  }
};

module.exports = {
  getUserEndingPhotos,
  getEndingPhotoById,
  deleteEndingPhoto,
  getUserEndingPhotoStats
};