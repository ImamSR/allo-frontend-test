<template>
  <v-dialog
    :model-value="modelValue"
    max-width="560"
    @update:model-value="handleOpenChange"
  >
    <v-card rounded="lg">
      <v-card-title class="pt-5 px-6">
        Add New Rocket
      </v-card-title>

      <v-form
        ref="formRef"
        @submit.prevent="handleSubmit"
      >
        <v-card-text class="px-6 pt-2">
          <v-text-field
            v-model="form.fullName"
            label="Rocket Name *"
            placeholder="e.g. Starship Block 3"
            variant="outlined"
            density="comfortable"
            :rules="[requiredRule]"
            class="mb-2"
          />

          <v-textarea
            v-model="form.description"
            label="Description"
            placeholder="Brief overview of the rocket..."
            variant="outlined"
            density="comfortable"
            rows="3"
            class="mb-2"
          />

          <v-text-field
            v-model="form.imageUrl"
            label="Image URL"
            placeholder="https://example.com/rocket.jpg"
            variant="outlined"
            density="comfortable"
            :rules="[optionalUrlRule]"
            class="mb-2"
          />

          <v-row dense>
            <v-col
              cols="12"
              sm="6"
            >
              <v-text-field
                v-model="costInput"
                label="Cost per Launch (USD)"
                placeholder="e.g. 62000000"
                type="number"
                min="0"
                variant="outlined"
                density="comfortable"
                :rules="[optionalCostRule]"
              />
            </v-col>

            <v-col
              cols="12"
              sm="6"
            >
              <v-text-field
                v-model="form.country"
                label="Country"
                placeholder="e.g. USA"
                variant="outlined"
                density="comfortable"
              />
            </v-col>
          </v-row>

          <v-text-field
            v-model="form.firstFlight"
            label="First Flight"
            type="date"
            variant="outlined"
            density="comfortable"
            class="mt-2"
          />

          <v-radio-group
            v-model="form.storage"
            label="Save to"
            inline
            hide-details
            class="mt-2"
          >
            <v-radio
              label="Local Storage (persists)"
              value="local"
            />
            <v-radio
              label="Session Storage (this tab)"
              value="session"
            />
          </v-radio-group>
        </v-card-text>

        <v-card-actions class="px-6 pb-5">
          <v-spacer />
          <v-btn
            variant="text"
            @click="close"
          >
            Cancel
          </v-btn>
          <v-btn
            color="primary"
            variant="elevated"
            type="submit"
          >
            Save Rocket
          </v-btn>
        </v-card-actions>
      </v-form>
    </v-card>
  </v-dialog>
</template>

<script lang="ts" setup>
// Modal form for adding a new rocket to in-memory state.

import { reactive, ref } from 'vue'
import type { VForm } from 'vuetify/components'
import type { NewRocketInput, StorageScope } from '@/types/rocket'

defineProps<{
  modelValue: boolean
}>()

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  'submit': [payload: NewRocketInput]
}>()

const formRef = ref<VForm | null>(null)
const costInput = ref('')
const form = reactive({
  fullName: '',
  description: '',
  imageUrl: '',
  country: '',
  firstFlight: '',
  storage: 'local' as StorageScope,
})

const requiredRule = (value: string) =>
  Boolean(value?.trim()) || 'Rocket name is required.'

const optionalUrlRule = (value: string) => {
  if (!value?.trim()) return true
  try {
    const parsed = new URL(value.trim())
    return parsed.protocol === 'http:' || parsed.protocol === 'https:'
      || 'Image URL must start with http:// or https://'
  } catch {
    return 'Please enter a valid URL.'
  }
}

const optionalCostRule = (value: string) => {
  if (!value?.trim()) return true
  const num = Number(value)
  return (Number.isFinite(num) && num >= 0) || 'Cost must be a non-negative number.'
}

function resetForm () {
  form.fullName = ''
  form.description = ''
  form.imageUrl = ''
  form.country = ''
  form.firstFlight = ''
  form.storage = 'local'
  costInput.value = ''
  formRef.value?.resetValidation()
}

function close () {
  resetForm()
  emit('update:modelValue', false)
}

function handleOpenChange (open: boolean) {
  if (!open) close()
  else emit('update:modelValue', true)
}

async function handleSubmit () {
  const result = await formRef.value?.validate()
  if (!result?.valid) return

  const parsedCost = costInput.value.trim() ? Number(costInput.value) : null
  emit('submit', {
    fullName: form.fullName,
    description: form.description,
    imageUrl: form.imageUrl,
    launchCost: parsedCost !== null && Number.isFinite(parsedCost) ? parsedCost : null,
    country: form.country,
    firstFlight: form.firstFlight,
    storage: form.storage,
  })
  close()
}
</script>
