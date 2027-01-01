// The building: one flat on every floor. Nothing is locked; the dark windows are still being built.
import {TX} from './text.js';
import {TEXT as K} from './kitchen-text.js';
import {TEXT as N} from './narrow-text.js';
import {TEXT as L4} from './guest-text.js';
import {TEXT as L5} from './teta-text.js';
import {TEXT as L6} from './roof-text.js';
const four={ar:{},en:{}};for(const l of['ar','en'])for(const k of['title','pitch','facing','corner','under','own'])four[l][k]=TX[l][k];
export const LEVELS=[
 {id:'four',mod:()=>import('./four.js').then(m=>m.Four),P:'room',C:'city',D:'dolls',mb:[1.66,1.16,1.76],text:four,store:'room4.album',ideas:['facing','corner','under'],sky:'sunset'},
 {id:'fridge',mod:()=>import('./kitchen.js').then(m=>m.Kitchen),P:'kitchen',C:'street',D:'dolls2',mb:[1.52,1.93,2.29],text:K,store:'fridge.album',ideas:['west','east','guard','swing'],sky:'dawn'},
 {id:'narrow',mod:()=>import('./narrow.js').then(m=>m.Narrow),P:'narrow',C:'alley',D:'dolls3',mb:[1.38,1.95,2.18],text:N,store:'narrow.album',ideas:['under','window','climb'],sky:'rain'},
 {id:'guest',mod:()=>import('./guest.js').then(m=>m.Guest),P:'guest',C:'midan',D:'dolls4',mb:[3.26,2.44,4.37],text:L4,store:'guest.album',ideas:['chairs','sofa','niche'],sky:'dusk'},
 {id:'grandma',mod:()=>import('./teta.js').then(m=>m.Teta),P:'teta',C:'nile',D:'dolls5',mb:[2.01,1.66,2.69],text:L5,store:'grandma.album',ideas:['wall','chairs','sofa','buf'],sky:'dusk'},
 {id:'roof',mod:()=>import('./roof.js').then(m=>m.Roof),P:'roof',C:'sath',D:'dolls6',mb:[2.44,1.41,3.12],text:L6,store:'roof.album',ideas:['door','window','screen'],sky:'sunset'}];
export const level=id=>LEVELS.find(l=>l.id===id);
export const album=l=>{try{return JSON.parse(localStorage.getItem(l.store)||'{}')}catch{return{}}};
export const best=l=>{const a=l.store?album(l):{};return Math.min(5,Math.floor((a.best||0)/1000))};
