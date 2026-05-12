<script setup lang="ts">
import { ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useAuthStore } from '../stores/auth';

const route = useRoute()
const router = useRouter()
const { register } = useAuthStore()

const username = ref('')
const password = ref('')
const email = ref('')
const address = ref('')
const errorMsg = ref('')
const loading = ref(false)

async function handleRegister(): Promise<void> {
  errorMsg.value = ''
  loading.value = true
  try {
    await register({ username: username.value, password: password.value, email: email.value, address: address.value })
    const redirect = route.query.redirect as string | undefined
    router.push(redirect ?? { name: 'shop' })
  } catch (e) {
    errorMsg.value = e instanceof Error ? e.message : 'Registration failed'
  } finally {
    loading.value = false
  }
}

function goToLogin(): void {
  router.push({ name: 'login', query: route.query })
}
</script>

<template>
  <div class="auth-wrapper">
    <div class="auth-card">
      <h2>Create Account</h2>

      <form @submit.prevent="handleRegister">
        <div class="field">
          <label for="reg-username">Username</label>
          <input
            id="reg-username"
            v-model="username"
            type="text"
            autocomplete="username"
            placeholder="Choose a username"
            required
          />
        </div>

        <div class="field">
          <label for="reg-password">Password</label>
          <input
            id="reg-password"
            v-model="password"
            type="password"
            autocomplete="new-password"
            placeholder="Choose a password"
            required
          />
        </div>

        <div class="field">
          <label for="reg-email">Email</label>
          <input
            id="reg-email"
            v-model="email"
            type="email"
            autocomplete="email"
            placeholder="your@email.com"
            required
          />
        </div>

        <div class="field">
          <label for="reg-address">Delivery Address</label>
          <input
            id="reg-address"
            v-model="address"
            type="text"
            placeholder="e.g. 123 Main St, City"
            required
          />
        </div>

        <p v-if="errorMsg" role="alert" class="error">{{ errorMsg }}</p>

        <button type="submit" class="submit-btn" :disabled="loading">
          {{ loading ? 'Creating account…' : 'Create Account' }}
        </button>
      </form>

      <p class="switch-link">
        Already have an account?
        <button class="link-btn" @click="goToLogin">Sign in</button>
      </p>
    </div>
  </div>
</template>

<style scoped src="../styles/auth-forms.css" />
