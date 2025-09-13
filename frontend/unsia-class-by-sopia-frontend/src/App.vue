<template>
  <div id="app">
    <header class="app-header">
      <div class="header-content">
        <h1>UNSIA_class-by_Sopia</h1>
        <p>🎓 Sistem Pendaftaran Kelas Online Real-time</p>
      </div>
    </header>
    
    <main class="app-main">
      <ClassList />
    </main>
    
    <footer class="app-footer">
      <p>© 2025 UNSIA - Developed by Sopia</p>
    </footer>
  </div>
</template>

<script>
import ClassList from './components/ClassList.vue'

export default {
  name: 'App',
  components: {
    ClassList
  }
}
</script>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
  background: linear-gradient(135deg, #fce4ec 0%, #bbdefb 100%);
  min-height: 100vh;
}

#app {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.app-header {
  background: linear-gradient(135deg, #ec407a 0%, #42a5f5 100%);
  color: white;
  padding: 2rem 0;
  text-align: center;
  box-shadow: 0 4px 15px rgba(0,0,0,0.1);
}

.header-content h1 {
  font-size: 2.5em;
  margin-bottom: 0.5rem;
  font-weight: 600;
}

.header-content p {
  font-size: 1.2em;
  opacity: 0.9;
}

.app-main {
  flex: 1;
  padding: 2rem;
  max-width: 1200px;
  margin: 0 auto;
  width: 100%;
}

.app-footer {
  background: linear-gradient(135deg, #42a5f5 0%, #1976d2 100%);
  color: white;
  text-align: center;
  padding: 1.5rem 0;
  margin-top: auto;
}

.app-footer p {
  opacity: 0.9;
}

/* Responsive design */
@media (max-width: 768px) {
  .app-main {
    padding: 1rem;
  }
  
  .header-content h1 {
    font-size: 2em;
  }
}
</style>