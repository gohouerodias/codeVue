<template>
    <div>
        <Header />
        <div class="container my-4">
            <div class="page-title-section">
                <h1>{{ $route.meta.title }}</h1>
            </div>
        </div>
        <main class="container my-4">
            <router-view></router-view>
        </main>
        <Footer>Copyright ©2026 All rights reserved | This template is made with by Colorlib</Footer>
    </div>
</template>

<script>
import Footer from '@/components/Footer.vue';
import Header from '@/components/Header.vue';

export default {
    name: 'LayoutPage',
    components: {
        Header, Footer
    }
}
</script>

<style scoped>
.page-title-section {
    padding: 20px 0;
    border-bottom: 2px solid #f39c12;
}

.page-title-section h1 {
    margin: 0;
    font-size: 2.5rem;
    color: #333;
    font-weight: 600;
}
</style>