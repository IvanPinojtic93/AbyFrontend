<script setup lang="ts">
import { ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useAuthStore } from '../stores/auth';

const route = useRoute()
const router = useRouter()
const { login } = useAuthStore()

const username = ref('')
const password = ref('')
const errorMsg = ref('')
const loading = ref(false)

async function handleLogin(): Promise<void> {
  errorMsg.value = ''
  loading.value = true
  try {
    await login({ username: username.value, password: password.value })
    const redirect = route.query.redirect as string | undefined
    router.push(redirect ?? { name: 'shop' })
  } catch (e) {
    errorMsg.value = e instanceof Error ? e.message : 'Login failed'
  } finally {
    loading.value = false
  }
}

function goToRegister(): void {
  router.push({ name: 'register', query: route.query })
}
</script>

<template>
  <div class="auth-wrapper">
    <div class="auth-card">
      <h2>Sign In</h2>

      <form @submit.prevent="handleLogin">
        <div class="field">
          <label for="username">Username</label>
          <input
            id="username"
            v-model="username"
            type="text"
            autocomplete="username"
            placeholder=""
            required
          />
        </div>

        <div class="field">
          <label for="password">Password</label>
          <input
            id="password"
            v-model="password"
            type="password"
            autocomplete="current-password"
            placeholder=""
            required
          />
        </div>

        <p v-if="errorMsg" role="alert" class="error">{{ errorMsg }}</p>

        <button type="submit" class="submit-btn" :disabled="loading">
          {{ loading ? 'Signing in…' : 'Sign In' }}
        </button>
      </form>

      <p class="switch-link">
        No account?
        <button class="link-btn" @click="goToRegister">Register here</button>
      </p>
    </div>
  </div>
</template>

<style scoped src="../styles/auth-forms.css" />
