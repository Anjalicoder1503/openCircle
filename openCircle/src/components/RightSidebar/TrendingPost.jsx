import { Card, Spinner } from "react-bootstrap";
import { BiTrendingUp } from "react-icons/bi";
import { useEffect,useState } from "react";

import { api } from "../../services/api";


const TrendingPosts =()=>{


const [posts,setPosts]=useState([]);

const [loading,setLoading]=useState(true);



useEffect(()=>{


const fetchPosts=async()=>{

try{


const data =
await api.getPosts({
limit:5,
sort:"hot"
});


setPosts(data);


}
catch(error){

console.log(
"Trending posts error:",
error.message
);


}
finally{

setLoading(false);

}

};


fetchPosts();


},[]);




return (

<Card className="sidebar-card mb-3">


<Card.Body>


<h6 className="sidebar-title">


<BiTrendingUp className="trend-icon"/>


Trending Posts


</h6>



{
loading ?


<div className="text-center">

<Spinner size="sm"/>

</div>



:

posts.length===0 ?


<small className="text-muted">
No posts yet
</small>



:


posts.map(post=>(


<div

key={
post._id
}

className="post-item"

>

{post.title}


</div>


))


}



</Card.Body>


</Card>


)


}


export default TrendingPosts;