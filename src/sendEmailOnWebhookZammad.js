import dotenv from 'dotenv';
import {emailHtmlText} from './htmlEmail.js';
import logger from './logger.js';
import fetch from 'node-fetch';
import {zammadBaseUrl, zammadAuthHeader} from './zammadConfig.js';
import {deliveryPlan} from './testMode.js';
dotenv.config();

const token_maya = zammadAuthHeader();
const urlSendEmail = `${zammadBaseUrl}/api/v1/ticket_articles`;

export async function sendEmailOnWebhookZammad(contactPersonName, recipientEmail, positionContact, institution, departm, purposeAccess, dataTitle, dataset_uuid, ticketId, nameCustodian, surnameCustodian, emailCustodian) { 
    //text of the email to the data custodian
    const emailHtml = emailHtmlText(contactPersonName, recipientEmail, positionContact, institution, departm, purposeAccess, dataTitle, dataset_uuid, nameCustodian, surnameCustodian);
    const plan = deliveryPlan(emailCustodian, 'Data access request');
    const content = {
        "ticket_id": ticketId,  
        "subject": plan.subject,
        "body": emailHtml,
        "content_type": "text/html",
        "type": "email",
        "internal": "false",
        "sender": "Agent",
        "time_unit": "0",
        //"internal": true,  //set true if wnat to be hidden from external user
        // "from":"curation-support@ebrains.eu", -- fails at SMTP
        "origin_by_id": "1292",
        "to": plan.to  //data custodian email
    };
    if (!plan.send) {
        logger.info(`TEST: would send the custodian email on ticket ${ticketId} to ${plan.to}, subject "${plan.subject}" (${plan.note})`);
        return;
    }
    if (plan.note) logger.warn(plan.note);
    try {
        const response = await fetch(urlSendEmail, {
            method: 'post',
            body: JSON.stringify(content),
            headers: {'Content-Type': 'application/json', 'Authorization': token_maya}
        });
        const data = await response.json();
        if (response.ok) {
            logger.info(`Email is sent to the data custodian, message id: ${data.message_id}`);
        }
        else {
            throw new Error('Error sending email to the data custodian: ' + response.status);
        }
    } catch (error) {
        throw new Error(`Error sending email: ${error.message}`);
    }
};