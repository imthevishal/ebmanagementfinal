
let cases=[
 {id:1,title:"Solar Energy School",description:"Installed solar panels",reduction:"35% CO2 reduction",location:"India"},
 {id:2,title:"Electric Buses",description:"City replaced diesel buses",reduction:"50% emission reduction",location:"UK"}
];

exports.handler=async function(event){
 const {httpMethod}=event;

 if(httpMethod==="GET"){
   return {
     statusCode:200,
     body:JSON.stringify(cases)
   };
 }

 if(httpMethod==="POST"){
   const data=JSON.parse(event.body);
   const newCase={id:Date.now(),...data};
   cases.push(newCase);

   return{
     statusCode:200,
     body:JSON.stringify(newCase)
   };
 }

 if(httpMethod==="DELETE"){
   const {id}=JSON.parse(event.body);
   cases=cases.filter(c=>c.id!=id);

   return{
     statusCode:200,
     body:JSON.stringify({deleted:id})
   };
 }

 return {statusCode:405,body:"Method Not Allowed"};
}
