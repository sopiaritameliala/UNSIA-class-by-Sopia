<template>
  <div class="class-list">
    <h2>🎓 Daftar Kelas Tersedia</h2>
    
    <div v-if="loading" class="loading">
      <div class="spinner"></div>
      <p>Memuat kelas...</p>
    </div>
    
    <div v-else-if="error" class="error">
      <p>❌ {{ error }}</p>
      <button @click="fetchClasses" class="retry-btn">Coba Lagi</button>
    </div>
    
    <div v-else class="classes-container">
      <div v-for="cls in classes" :key="cls.id" class="class-card">
        <div class="card-header">
          <h3>{{ cls.title }}</h3>
          <span class="quota-badge" :class="{ 'quota-low': cls.availableQuota < 5 }">
            {{ cls.availableQuota }} tersisa
          </span>
        </div>
        
        <p class="description">{{ cls.description }}</p>
        
        <div class="quota-info">
          <div class="quota-stats">
            <span class="quota-text">Kuota: {{ cls.availableQuota }}/{{ cls.totalQuota }}</span>
            <span class="quota-percentage">{{ getQuotaPercentage(cls) }}%</span>
          </div>
          <div class="quota-bar">
            <div 
              class="quota-fill" 
              :style="{ width: getQuotaPercentage(cls) + '%' }"
              :class="{ 'quota-warning': getQuotaPercentage(cls) < 30 }"
            ></div>
          </div>
        </div>
        
        <button 
          @click="registerForClass(cls.id)"
          :disabled="cls.availableQuota === 0"
          class="register-btn"
          :class="{ 'btn-disabled': cls.availableQuota === 0 }"
        >
          {{ cls.availableQuota === 0 ? '🛑 Kelas Penuh' : '✅ Daftar Sekarang' }}
        </button>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'ClassList',
  data() {
    return {
      classes: [],
      loading: true,
      error: null
    }
  },
  async mounted() {
    await this.fetchClasses();
  },
  methods: {
    async fetchClasses() {
      try {
        this.loading = true;
        this.error = null;
        const response = await fetch('http://localhost:4000/api/classes');
        
        if (!response.ok) {
          throw new Error('Gagal memuat data kelas');
        }
        
        this.classes = await response.json();
      } catch (error) {
        this.error = error.message;
      } finally {
        this.loading = false;
      }
    },
    
    getQuotaPercentage(cls) {
      return Math.round((cls.availableQuota / cls.totalQuota) * 100);
    },
    
    async registerForClass(classId) {
      try {
        const response = await fetch(`http://localhost:4000/api/register/${classId}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            userId: 1
          })
        });
        
        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || 'Gagal mendaftar');
        }
        
        const result = await response.json();
        alert('🎉 Pendaftaran berhasil!');
        await this.fetchClasses();
        
      } catch (error) {
        alert('❌ Error: ' + error.message);
      }
    }
  }
}
</script>

<style scoped>
.class-list {
  padding: 20px;
}

h2 {
  text-align: center;
  color: #ec407a;
  margin-bottom: 30px;
  font-size: 2em;
  text-shadow: 1px 1px 2px rgba(0,0,0,0.1);
}

.classes-container {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
  gap: 20px;
  margin-top: 20px;
}

.class-card {
  background: linear-gradient(135deg, #ffffff 0%, #fce4ec 100%);
  border-radius: 15px;
  padding: 25px;
  box-shadow: 0 8px 25px rgba(236, 64, 122, 0.15);
  border: 2px solid #f48fb1;
  transition: transform 0.3s ease, box-shadow 0.3s ease;
}

.class-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 12px 35px rgba(236, 64, 122, 0.25);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
}

.card-header h3 {
  color: #42a5f5;
  font-size: 1.4em;
  margin: 0;
}

.quota-badge {
  background: linear-gradient(135deg, #42a5f5, #90caf9);
  color: white;
  padding: 5px 12px;
  border-radius: 20px;
  font-size: 0.9em;
  font-weight: bold;
}

.quota-badge.quota-low {
  background: linear-gradient(135deg, #ec407a, #f48fb1);
}

.description {
  color: #666;
  line-height: 1.6;
  margin-bottom: 20px;
}

.quota-info {
  margin: 20px 0;
}

.quota-stats {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.quota-text {
  color: #42a5f5;
  font-weight: 500;
}

.quota-percentage {
  color: #ec407a;
  font-weight: bold;
}

.quota-bar {
  width: 100%;
  height: 10px;
  background: #e3f2fd;
  border-radius: 10px;
  overflow: hidden;
}

.quota-fill {
  height: 100%;
  background: linear-gradient(90deg, #42a5f5, #90caf9);
  border-radius: 10px;
  transition: width 0.5s ease;
}

.quota-fill.quota-warning {
  background: linear-gradient(90deg, #ec407a, #f48fb1);
}

.register-btn {
  width: 100%;
  background: linear-gradient(135deg, #ec407a, #f48fb1);
  color: white;
  border: none;
  padding: 15px;
  border-radius: 10px;
  font-size: 1.1em;
  font-weight: bold;
  cursor: pointer;
  transition: all 0.3s ease;
}

.register-btn:hover:not(.btn-disabled) {
  background: linear-gradient(135deg, #d81b60, #ec407a);
  transform: scale(1.02);
}

.btn-disabled {
  background: linear-gradient(135deg, #ccc, #999);
  cursor: not-allowed;
  transform: none !important;
}

.loading {
  text-align: center;
  padding: 40px;
}

.spinner {
  width: 40px;
  height: 40px;
  border: 4px solid #f3f3f3;
  border-top: 4px solid #ec407a;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin: 0 auto 20px;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.error {
  text-align: center;
  padding: 30px;
  background: linear-gradient(135deg, #ffebee, #ffcdd2);
  border-radius: 10px;
  border: 2px solid #f44336;
}

.error p {
  color: #d32f2f;
  margin-bottom: 15px;
  font-size: 1.1em;
}

.retry-btn {
  background: linear-gradient(135deg, #42a5f5, #2196f3);
  color: white;
  border: none;
  padding: 10px 20px;
  border-radius: 8px;
  cursor: pointer;
  font-weight: bold;
}

.retry-btn:hover {
  background: linear-gradient(135deg, #2196f3, #1976d2);
}
</style>