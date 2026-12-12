import {test} from "node:test";
import assert from "node:assert/strict";
import {contactSchema} from "./contact.schema";
const base={headline:"Legacy",bodyText:"Legacy",cta1Label:"Office",cta2Label:"Enquiries",cta1Email:"office@example.com",cta2Email:"contact@example.com"};
test("accept email and UK/international telephone formats",()=>{for(const v of ["office@example.com","020 7946 0000","+44 20 7946 0000","0044 20 7946 0000","07700 900123"])assert.equal(contactSchema.safeParse({...base,cta1Email:v}).success,true,v);});
test("reject invalid destinations",()=>{for(const v of ["javascript:alert(1)","tel:123","123","https://example.com","office@example.com?subject=x","1234567890123456",""])assert.equal(contactSchema.safeParse({...base,cta2Email:v}).success,false,v);});
