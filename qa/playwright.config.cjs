const {defineConfig}=require('@playwright/test');
const path=require('node:path');
const baseURL=process.env.QA_BASE_URL||'http://127.0.0.1:8769';
module.exports=defineConfig({testDir:__dirname,timeout:45000,retries:0,workers:2,reporter:[['list'],['json',{outputFile:'qa-results.json'}]],use:{baseURL,trace:'retain-on-failure',screenshot:'only-on-failure',acceptDownloads:true,reducedMotion:'reduce'},projects:['chromium','firefox','webkit'].map(browserName=>({name:browserName,use:{browserName}})),webServer:process.env.QA_BASE_URL?undefined:{command:'python3 -m http.server 8769 --bind 127.0.0.1',cwd:path.resolve(__dirname,'..'),url:baseURL,reuseExistingServer:false}});
