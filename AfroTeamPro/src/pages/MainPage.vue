<template>
 <Banner/>
    <!-- popular_program_area_start  -->
    <div class="popular_program_area mt-5">
        <div class="container">
            <div class="row">
                <div class="col-lg-12">
                    <div class="section_title text-center">
                        <h3>University News</h3>
                    </div>
                </div>
            </div>


              <!-- University  News -->
            <div class="tab-content" id="nav-tabContent">
                <div class="tab-pane fade show active" id="nav-home" role="tabpanel" aria-labelledby="nav-home-tab">
                    <div class="row">
                       <UniversityNewlist />
                    </div>
                    <div class="text-center">
                        <router-link :to="{path:'newsFeed'}" class="boxed-btn5">More news</router-link>

</div>
                </div>
                </div>
        </div>
    </div>
    <!-- popular_program_area_end -->

</template>

<script>
import Banner from '../components/Banner.vue';
import UniversityNewlist from '../components/UniversityNewlist.vue';

export default {
    name: 'MainPage',
    components: {
      Banner,UniversityNewlist
    }
}
</script>