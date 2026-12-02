<template>
  <v-row
    align="center"
    class="mb-4"
    dense
  >
    <v-col
      cols="12"
      sm="8"
      md="9"
    >
      <v-text-field
        :model-value="modelValue"
        label="Filter rockets"
        placeholder="Search by name, description, or country..."
        prepend-inner-icon="mdi-magnify"
        variant="outlined"
        density="comfortable"
        clearable
        hide-details
        @update:model-value="emit('update:modelValue', $event ?? '')"
      />
    </v-col>

    <v-col
      cols="12"
      sm="4"
      md="3"
      class="d-flex justify-sm-end"
    >
      <v-btn
        color="primary"
        prepend-icon="mdi-plus"
        size="large"
        block
        @click="emit('add')"
      >
        Add Rocket
      </v-btn>
    </v-col>
  </v-row>
</template>

<script lang="ts" setup>
// Search filter input and "Add Rocket" button bar.

defineProps<{
  modelValue: string
}>()

const emit = defineEmits<{
  'update:modelValue': [value: string]
  'add': []
}>()
</script>
