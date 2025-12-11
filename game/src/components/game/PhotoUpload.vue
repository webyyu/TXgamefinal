<script setup>
import { ref } from 'vue'
import { uploadPhoto } from '../../api/photos.js'

const props = defineProps({
  visible: { type: Boolean, default: false }
})

const emit = defineEmits(['close', 'photo-selected'])

const fileInput = ref(null)
const uploading = ref(false)
const errorMsg = ref('')

function triggerFileSelect() {
  console.log('[PhotoUpload] 触发文件选择')
  fileInput.value?.click()
}

async function handleFileSelect(event) {
  const file = event.target.files?.[0]
  if (file) {
    console.log('[PhotoUpload] 用户选择文件:', file.name)
    uploading.value = true
    errorMsg.value = ''
    
    try {
      // 文件验证
      const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp']
      if (!allowedTypes.includes(file.type)) {
        throw new Error('不支持的文件类型，请上传 JPG、PNG、GIF 或 WebP 格式的图片')
      }

      if (file.size > 10 * 1024 * 1024) {
        throw new Error('文件大小不能超过10MB')
      }
      
      // 创建预览URL
      const previewUrl = URL.createObjectURL(file)
      
      // 获取token
      const token = localStorage.getItem('userToken')
      if (!token) {
        throw new Error('请先登录')
      }
      
      // 调用真实的上传API
      const result = await uploadPhoto(file, token)
      
      console.log('[PhotoUpload] 文件上传成功:', result)
      
      // 发送照片选择事件
      emit('photo-selected', {
        file,
        previewUrl,
        name: file.name,
        size: file.size,
        apiResult: result // 添加API返回的结果
      })
      
    } catch (error) {
      console.error('[PhotoUpload] 上传失败:', error)
      errorMsg.value = `上传失败: ${error.message}`
    } finally {
      uploading.value = false
      
      // 重置文件输入
      if (fileInput.value) {
        fileInput.value.value = ''
      }
    }
  }
}

function closeUpload() {
  console.log('[PhotoUpload] 用户关闭上传弹窗')
  errorMsg.value = ''
  emit('close')
}
</script>

<template>
  <div v-if="visible" class="photo-upload-container">
    <div class="photo-upload-dialog">
      <div class="photo-upload-header">
        <h3>拍摄生物照片</h3>
        <button class="close-btn" @click="closeUpload">×</button>
      </div>
      
      <div class="photo-upload-content">
        <div class="upload-area" @click="triggerFileSelect">
          <p class="upload-text">点击选择照片</p>
          <p class="upload-subtext">支持从相册选择或拍摄新照片</p>
        </div>
        
        <input 
          ref="fileInput"
          type="file" 
          accept="image/*"
          style="display: none"
          @change="handleFileSelect"
        />
        
        <div v-if="uploading" class="upload-status">
          <div class="loading-spinner"></div>
          <p>正在处理照片...</p>
        </div>
        
        <div v-if="errorMsg" class="error-message">
          {{ errorMsg }}
        </div>
      </div>
      
      <div class="photo-upload-footer">
        <button class="cancel-btn" @click="closeUpload">取消</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.photo-upload-container {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.7);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
}

.photo-upload-dialog {
  background-color: white;
  border-radius: 12px;
  width: 90%;
  max-width: 400px;
  overflow: hidden;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
}

.photo-upload-header {
  padding: 16px;
  border-bottom: 1px solid #eee;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.photo-upload-header h3 {
  margin: 0;
  font-size: 18px;
  color: #333;
}

.close-btn {
  background: none;
  border: none;
  font-size: 24px;
  cursor: pointer;
  color: #999;
}

.photo-upload-content {
  padding: 24px;
}

.upload-area {
  border: 2px dashed #ddd;
  border-radius: 8px;
  padding: 32px 16px;
  text-align: center;
  cursor: pointer;
  transition: all 0.2s;
}

.upload-area:hover {
  border-color: #4CAF50;
  background-color: rgba(76, 175, 80, 0.05);
}

.upload-text {
  font-size: 18px;
  margin: 8px 0;
  color: #333;
}

.upload-subtext {
  font-size: 14px;
  color: #888;
  margin: 4px 0;
}

.upload-status {
  margin-top: 16px;
  text-align: center;
  color: #666;
}

.error-message {
  margin-top: 16px;
  padding: 10px;
  background-color: #ffebee;
  border: 1px solid #ffcdd2;
  border-radius: 4px;
  color: #d32f2f;
  font-size: 14px;
  text-align: center;
}

.loading-spinner {
  display: inline-block;
  width: 24px;
  height: 24px;
  border: 3px solid rgba(0, 0, 0, 0.1);
  border-radius: 50%;
  border-top-color: #4CAF50;
  animation: spin 1s ease-in-out infinite;
  margin-right: 8px;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.photo-upload-footer {
  padding: 16px;
  border-top: 1px solid #eee;
  text-align: right;
}

.cancel-btn {
  padding: 8px 16px;
  background-color: #f5f5f5;
  border: none;
  border-radius: 4px;
  color: #666;
  cursor: pointer;
  font-size: 14px;
}

.cancel-btn:hover {
  background-color: #e0e0e0;
}
</style>