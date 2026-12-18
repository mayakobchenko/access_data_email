import dotenv from 'dotenv';
import fetch from 'node-fetch';
import logger from './logger.js';
import {zammadBaseUrl, zammadAuthHeader} from './zammadConfig.js';
dotenv.config();

const token_maya = zammadAuthHeader();
const myHeaders = new Headers();
myHeaders.append("Content-Type", "application/json");
myHeaders.append("Authorization", token_maya);    
myHeaders.append("Accept", '*/*');
const mayaHeaders = {headers: myHeaders};

//https://support.ebrains.eu/#ticket/zoom/{ticket_id} 

const searchTitle = 'Request for externally hosted datasets';
export async function zammadTicket (ticketId) {
    try {
        const articleUrl = `${zammadBaseUrl}/api/v1/tickets/${ticketId}`;
        const response = await fetch(articleUrl, mayaHeaders); 
        if (!response.ok) {
            // e.g. 401 invalid token, 403 not allowed (or the Authorization header was lost in a redirect), 404 no such ticket
            throw new Error(`Zammad answered ${response.status} ${response.statusText} for ticket ${ticketId} at ${zammadBaseUrl}`);
        }
        const data = await response.json();
        const dataTitle = data.title;
        logger.info(`Submitted ticket title in zammad: ${dataTitle}`);
        const ticketNumber = data.number;
        const isTicket = dataTitle.includes(searchTitle);
        let refNumber = null;
        let submissionId = 0;
        const regex = /(?<=Ref\.?\s?)\d+/;
        //const regex = /\(Ref\.?\s*(\d+)\)/;
        if (isTicket) {
            const match = dataTitle.match(regex);
            refNumber = match[0];
            submissionId = parseInt(refNumber, 10);
            //refNumber = match[1];
            logger.info(`Submitted nettskjema id: ${refNumber}`);
        } else {
            logger.info('No nettskjema id in the ticket');
        }
        return {isTicket, ticketNumber, submissionId};
    } catch (error) {
        throw new Error(`Error fetching nettskjema id from zammad ticket: ${error.message}`);
    }
}