import { Card, Spinner } from "react-bootstrap";
import { FaFire } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";

import { api } from "../../services/api";

import "./RightSidebar.css";


const TrendingCommunities = () => {

  const navigate = useNavigate();

  const [communities,setCommunities] = useState([]);

  const [loading,setLoading] = useState(true);


  useEffect(()=>{

    const fetchCommunities = async()=>{

      try{

        const data = await api.getCommunities();

        // latest / popular first
        setCommunities(
          data.slice(0,5)
        );

      }
      catch(error){

        console.log(
          "Trending community error:",
          error.message
        );

      }
      finally{

        setLoading(false);

      }

    };


    fetchCommunities();


  },[]);



  return (

    <Card className="sidebar-card mb-3">

      <Card.Body>


        <h6 className="sidebar-title">

          <FaFire className="fire-icon"/>

          Trending Communities

        </h6>



        {
          loading ? (

            <div className="text-center">

              <Spinner
                size="sm"
              />

            </div>


          ) : communities.length===0 ? (

            <small className="text-muted">
              No communities yet
            </small>


          ) : (


            communities.map((community)=>(


              <div

                key={
                  community._id
                }

                className="community-item"

                onClick={()=>{

                  navigate(
                    `/community/${community.name}`
                  )

                }}

              >


                <div>


                  <div className="fw-semibold small">

                    r/{community.name}

                  </div>


                  <small className="text-muted">

                    {
                      community.membersCount || 0
                    }
                    {" "}
                    members

                  </small>


                </div>


                <button>

                  View

                </button>


              </div>


            ))


          )
        }


      </Card.Body>

    </Card>

  );


};


export default TrendingCommunities;