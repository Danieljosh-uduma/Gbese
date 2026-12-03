import { authed } from "./request";

function benefactorList(token: string | undefined) {
    return authed('/v5/benefactor', token)
}

function getUserDetails(token: string | undefined) {
    return authed('/v5/user/account', token)
}

function getProfileStat(token: string | undefined) {
    return authed('/v5/user/stat', token)
}

function getProfileStatForUser(token: string | undefined, id: string | undefined) {
    return authed(`/v5/user/stat/${id}`, token)
}

export {
    benefactorList,
    getUserDetails,
    getProfileStat,
    getProfileStatForUser,
}
