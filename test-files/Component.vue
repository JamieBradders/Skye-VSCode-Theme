<script setup lang="ts">
import { ref, computed } from "vue";

const props = defineProps<{ people: { name: string; email: string }[] }>();
const count = ref(0);
const total = computed(() => props.people.length + count.value);
</script>

<template>
  <ul role="list" class="divide-y divide-gray-100">
    <li v-for="person in people" :key="person.email" class="flex py-4">
      <div class="ml-3 overflow-hidden">
        <p class="text-sm font-medium text-gray-900">{{ person.name }}</p>
        <p v-if="person.email" class="truncate text-sm text-gray-500">{{ person.email }}</p>
      </div>
    </li>
  </ul>
  <button @click="count++" class="rounded-md bg-blue-600 px-3 py-2">Total: {{ total }}</button>
</template>

<style scoped>
@reference "../app.css";

button {
  @apply text-2xl font-bold text-red-500;
}
</style>
