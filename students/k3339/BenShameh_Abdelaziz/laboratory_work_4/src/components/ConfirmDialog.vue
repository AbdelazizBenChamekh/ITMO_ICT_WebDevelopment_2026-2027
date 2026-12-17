<script setup>
defineProps({ modelValue: Boolean, text: { type: String, default: 'Вы уверены?' } })
defineEmits(['update:modelValue', 'confirm'])
</script>

<template>
  <v-dialog :model-value="modelValue" max-width="420" @update:model-value="$emit('update:modelValue', $event)">
    <v-card>
      <v-card-title>Подтверждение</v-card-title>
      <v-card-text>{{ text }}</v-card-text>
      <v-card-actions>
        <v-spacer />
        <v-btn @click="$emit('update:modelValue', false)">Отмена</v-btn>
        <v-btn color="error" @click="$emit('confirm'); $emit('update:modelValue', false)">Подтвердить</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>
