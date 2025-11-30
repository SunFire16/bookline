<template>
  <NuxtLayout name="admin">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 flex justify-between items-center">
      <h1 class="text-2xl font-semibold text-gray-900 dark:text-white">Employees</h1>
      <NuxtLink to="/admin/employees/new" class="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500">
        Add Employee
      </NuxtLink>
    </div>
    <div class="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 py-6">
      <div class="flex flex-col">
        <div class="-my-2 overflow-x-auto sm:-mx-6 lg:-mx-8">
          <div class="py-2 align-middle inline-block min-w-full sm:px-6 lg:px-8">
            <div class="shadow overflow-hidden border-b border-gray-200 dark:border-dark-700 sm:rounded-lg">
              <table class="min-w-full divide-y divide-gray-200 dark:divide-dark-700">
                <thead class="bg-gray-50 dark:bg-dark-700">
                  <tr>
                    <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                      Name
                    </th>
                    <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                      Specialty
                    </th>
                    <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                      Contact
                    </th>
                    <th scope="col" class="relative px-6 py-3">
                      <span class="sr-only">Edit</span>
                    </th>
                  </tr>
                </thead>
                <tbody class="bg-white dark:bg-dark-800 divide-y divide-gray-200 dark:divide-dark-700">
                  <tr v-for="employee in employeeStore.employees" :key="employee.id">
                    <td class="px-6 py-4 whitespace-nowrap">
                      <div class="flex items-center">
                        <div class="flex-shrink-0 h-10 w-10">
                          <img class="h-10 w-10 rounded-full object-cover" :src="employee.avatar_url || 'https://via.placeholder.com/40'" alt="" />
                        </div>
                        <div class="ml-4">
                          <div class="text-sm font-medium text-gray-900 dark:text-white">
                            {{ employee.name }}
                          </div>
                          <div class="text-sm text-gray-500 dark:text-gray-400">
                            {{ employee.email }}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap">
                      <div class="text-sm text-gray-900 dark:text-white">{{ employee.specialty }}</div>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap">
                      <div class="text-sm text-gray-900 dark:text-white">{{ employee.phone }}</div>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <a href="#" class="text-primary-600 hover:text-primary-900 dark:text-primary-400 mr-4">Edit</a>
                      <button @click="deleteEmployee(employee.id)" class="text-red-600 hover:text-red-900">Delete</button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  </NuxtLayout>
</template>

<script setup>
import { useEmployeeStore } from '~/stores/employees';
import { useBusinessStore } from '~/stores/business';

definePageMeta({
  middleware: 'auth'
});

const employeeStore = useEmployeeStore();
const businessStore = useBusinessStore();

onMounted(async () => {
    if (!businessStore.currentBusiness) {
        await businessStore.fetchMyBusinesses();
    }
    employeeStore.fetchEmployees();
});

const deleteEmployee = async (id) => {
    if (confirm('Are you sure?')) {
        await employeeStore.deleteEmployee(id);
    }
};
</script>
