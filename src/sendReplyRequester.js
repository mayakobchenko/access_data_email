import dotenv from 'dotenv';
import {replyEmailHtml} from './htmlEmailReply.js';
import logger from './logger.js';
import fetch from 'node-fetch';
import {zammadBaseUrl, zammadAuthHeader} from './zammadConfig.js';
import {deliveryPlan} from './testMode.js';
dotenv.config();

const token_maya = zammadAuthHeader();
const urlSendEmail = `${zammadBaseUrl}/api/v1/ticket_articles`;

export async function sendReply(contactPersonName, recipientEmail, dataTitle, dataset_uuid, ticketId) { 
    //text of the email to the data custodian
    const emailHtml = replyEmailHtml(contactPersonName, dataTitle, dataset_uuid);
    const plan = deliveryPlan(recipientEmail, 'Data access request');
    const content = {
        "ticket_id": ticketId,  
        "subject": plan.subject,
        "body": emailHtml,
        "content_type": "text/html",
        "type": "email",
        "internal": "false",
        "sender": "Agent",
        "time_unit": "0",
        // "from":"curation-support@ebrains.eu", -- fails at SMTP
        "origin_by_id": "1292",
        "to": plan.to  //data requester email
    };
    if (!plan.send) {
        logger.info(`TEST: would send the requester email on ticket ${ticketId} to ${plan.to}, subject "${plan.subject}" (${plan.note})`);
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
            logger.info(`Reply is sent: message id: ${data.message_id}`);
        }
        else {
            throw new Error('Error sending reply: ' + response.status);
        }
    } catch (error) {
        throw new Error(`Error sending email to the person requested data access: ${error.message}`);
    }
};