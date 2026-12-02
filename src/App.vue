<template>
  <v-app>
    <v-app-bar
      flat
      border="b"
    >
      <v-container class="d-flex align-center py-0">
        <router-link
          to="/"
          class="d-flex align-center ga-2 text-decoration-none text-high-emphasis"
        >
          <v-icon
            icon="mdi-rocket-launch"
            color="primary"
          />
          <span class="text-h6 font-weight-bold">SpaceX Rockets</span>
        </router-link>
      </v-container>
    </v-app-bar>

    <v-main>
      <v-container class="py-6">
        <router-view />
      </v-container>
    </v-main>
  </v-app>
</template>

<script lang="ts" setup>
// Root layout with top bar and router view.
</script>
